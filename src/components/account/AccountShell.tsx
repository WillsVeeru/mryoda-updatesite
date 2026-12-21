"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import ChatAssistant from "./ChatAssistant";
import { MY_HEALTH_HREF } from "@/lib/site";
import { useRegion } from "@/context/region.context";

/* custom Streamline nav icons (stroke inherits currentColor) */
const IconHealthOn = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path fill="#09bf37" d="M7 13.1C4.2 11.2.5 8.6.5 5.4.5 3.3 2.05 1.7 3.95 1.7c1.25 0 2.35.6 3.05 1.6.7-1 1.8-1.6 3.05-1.6 1.9 0 3.45 1.6 3.45 3.7 0 3.2-3.7 5.8-6.5 7.7Z" />
    <path d="M3.6 7.1h1.6l.8-1.5 1.5 2.9.75-1.4h2.15" stroke="#033f0f" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.1" fill="none" />
  </svg>
);
const IconProfile = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="m3.17188 12.5625 0.12377 -0.528c0.20645 -0.7775 0.65299 -1.4723 1.27877 -1.9838 0.68452 -0.55951 1.54143 -0.86515 2.42552 -0.86515s1.74099 0.30564 2.42552 0.86515c0.62574 0.5115 1.07234 1.2063 1.27874 1.9838l0.1239 0.5436" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M7 13.5c4.16 0 6.5 -2.34 6.5 -6.5S11.16 0.5 7 0.5 0.5 2.84 0.5 7s2.34 6.5 6.5 6.5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M6.99927 7.57996c1.4 0 2.1875 -0.7875 2.1875 -2.1875s-0.7875 -2.1875 -2.1875 -2.1875 -2.1875 0.7875 -2.1875 2.1875 0.7875 2.1875 2.1875 2.1875Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
  </svg>
);
const IconOrders = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M11.3673 0.952994c2.2235 0.344316 2.0433 3.484126 1.6213 5.010996 -1.2918 0.26779 -2.5066 0.26779 -3.79843 0C8.46445 1.85989 10.2967 0.922252 11.3673 0.952994Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M9.30273 7.01307c0.25112 2.14209 0.50955 4.34643 -0.69543 5.74523 0 0 -0.99309 0.4917 -3.64671 0.4917C2.30698 13.25 0.75 12.4603 0.75 12.4603c1.12219 -1.1787 1.03884 -3.30012 0.95568 -5.41647 -0.10527 -2.67923 -0.21022 -5.3504 2.13148 -6.09076C6.24127 0.684694 8.94083 0.6831 11.3464 0.94372c-0.0099 0.002825 -0.0198 0.005675 -0.0296 0.008551 -1.0714 -0.000076 -2.82447 0.962359 -2.13655 4.954919 0.03547 0.36372 0.07886 0.73386 0.12248 1.10588Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="m4.60425 3.96436 1.91001 0" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="m4.36133 7.10156 1.91001 0" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="m4.36133 10.2386 1.91001 0" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
  </svg>
);
const IconReports = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M4.17349 2.10889c-0.25729 0.02946 -0.60252 0.06018 -0.85608 0.09067 -0.24071 0.02894 -0.47967 0.05767 -0.71681 0.08492 -0.49602 0.05701 -0.88913 0.44564 -0.92587 0.93465 -0.23427 3.11835 -0.23427 6.06189 0 9.18027 0.03674 0.489 0.43009 0.8788 0.92783 0.9188 3.02054 0.2425 5.77459 0.2425 8.79514 0 0.4977 -0.04 0.8911 -0.4298 0.9278 -0.9188 0.2343 -3.11838 0.2343 -6.06192 0 -9.18027 -0.0367 -0.48901 -0.4298 -0.87764 -0.9259 -0.93465 -0.2371 -0.02725 -0.4761 -0.05598 -0.7168 -0.08492 -0.2535 -0.03049 -0.6081 -0.06121 -0.86532 -0.09067" stroke="currentColor" strokeWidth="1" />
    <path d="M8.30425 0.54519c0.97879 0.037253 1.52665 0.52425 1.52665 1.36417 0 0.83991 -0.54786 1.3269 -1.52665 1.36416 -1.58314 0.06025 -1.02527 0.06025 -2.60841 0 -0.97879 -0.03726 -1.52665 -0.52425 -1.52665 -1.36416 0 -0.83992 0.54786 -1.326918 1.52665 -1.36417 1.58314 -0.060253 1.02527 -0.060253 2.60841 0Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M6.51791 10.9247c-0.35858 -0.0375 -0.61671 -0.3481 -0.62799 -0.7085 -0.00864 -0.27614 -0.01555 -0.5496 -0.02071 -0.82142 -0.27482 -0.00519 -0.55129 -0.01215 -0.83055 -0.02089 -0.36035 -0.01127 -0.67095 -0.26938 -0.7085 -0.62795 -0.03917 -0.37406 -0.03917 -0.73735 0 -1.11142 0.03755 -0.35856 0.34815 -0.61667 0.7085 -0.62794 0.27925 -0.00874 0.55572 -0.0157 0.83054 -0.02089 0.00516 -0.27199 0.01207 -0.54562 0.02072 -0.82197 0.01128 -0.36037 0.26941 -0.67097 0.62799 -0.70851 0.37405 -0.03916 0.73731 -0.03916 1.11135 0 0.35858 0.03754 0.61671 0.34814 0.62799 0.70851 0.00865 0.27645 0.01556 0.55017 0.02073 0.82227 0.26967 0.00515 0.54095 0.01201 0.81491 0.02059 0.36036 0.01127 0.67096 0.26938 0.70851 0.62794 0.03917 0.37407 0.03917 0.73736 0 1.11142 -0.03755 0.35857 -0.34815 0.61668 -0.70851 0.62795 -0.27396 0.00857 -0.54524 0.01544 -0.81492 0.02059 -0.00517 0.27192 -0.01207 0.54548 -0.02072 0.82172 -0.01128 0.3604 -0.26941 0.671 -0.62799 0.7085 -0.37404 0.0392 -0.7373 0.0392 -1.11135 0Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
  </svg>
);
const IconPayments = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M13.5 5.40283H0.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M8.55518 9.21851h2.03252" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M0.5 10.4291c0 0.7914 0.61708 1.4413 1.39659 1.5782 1.16612 0.2048 2.20353 0.4938 5.10341 0.4938 2.89989 0 3.9373 -0.289 5.1034 -0.4938 0.7795 -0.1369 1.3966 -0.7868 1.3966 -1.5782V3.3237c0 -0.68329 -0.4623 -1.27519 -1.1356 -1.39122C11.251 1.74063 9.3766 1.4989 7 1.4989c-2.89988 0 -3.93729 0.28897 -5.10341 0.49376C1.11708 2.12956 0.5 2.77948 0.5 3.57093l0 6.85817Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
  </svg>
);
const IconFamily = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M6.99989 7.13942c0.90461 0 1.41346 -0.50884 1.41346 -1.41346 0 -0.90461 -0.50885 -1.41346 -1.41346 -1.41346 -0.90462 0 -1.41346 0.50885 -1.41346 1.41346 0 0.90462 0.50884 1.41346 1.41346 1.41346Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M9.0924 9.42947c0.21055 -1.21613 -0.79967 -2.2908 -2.09232 -2.2908 -1.29266 0 -2.30288 1.07467 -2.09233 2.2908 0.05409 0.31243 0.11213 0.61843 0.17203 0.88953 0.15371 0.6955 0.41532 1.5936 0.61863 2.2579 0.16848 0.5504 0.70029 0.9223 1.30167 0.9223 0.60137 0 1.13318 -0.3719 1.30166 -0.9223 0.20331 -0.6643 0.46492 -1.5624 0.61863 -2.2579 0.0599 -0.2711 0.11794 -0.5771 0.17203 -0.88953Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M4.00046 13.5001c-0.82323 0 -1.5568 -0.5408 -1.72413 -1.3638 -0.18707 -0.9201 -0.32993 -1.9582 -0.43841 -2.96577h-0.34733c-0.608271 0 -1.093157 -0.53152 -0.971876 -1.13838 0.124648 -0.62369 0.310054 -1.2183 0.559416 -1.79767 0.49141 -1.14175 1.68893 -1.73169 2.91319 -1.73446 0.00304 -0.00001 0.00609 -0.00002 0.00914 -0.00002 0.00365 0 0.0073 0.00001 0.01095 0.00002" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M6 2.5c0 -1.28 -0.72 -2 -2 -2s-2 0.72 -2 2 0.72 2 2 2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M10.0001 4.5c1.331 0 2.1029 0.79373 2.6515 1.88312 0.2874 0.57061 0.6296 2.36504 0.8357 3.64888 0.0952 0.5927 -0.3535 1.1174 -0.938 1.1174h-0.5883c-0.3514 1.0578 -0.6015 2.3506 -1.96295 2.3506" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
    <path d="M10 4.5c1.28 0 2 -0.72 2 -2s-0.72 -2 -2 -2 -2 0.72 -2 2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
  </svg>
);
const IconAddress = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M6.93725 0.5C4.08584 0.5 1.71922 2.79576 1.51606 5.75888c-0.09671 1.41058 0.20648 2.8742 1.05907 4.04055C3.58922 11.1867 4.62194 12.1395 6.2367 13.2597c0.46198 0.3204 1.06438 0.3204 1.52635 0 1.61477 -1.1202 2.64745 -2.073 3.66155 -3.46027 0.8526 -1.16635 1.1558 -2.62997 1.0591 -4.04055C12.2805 2.79576 9.91391 0.5 7.0625 0.5h-0.12525Z" stroke="currentColor" strokeWidth="1" />
    <path d="M6.99984 7.8969c1.07099 0 1.67343 -0.60243 1.67343 -1.67343 0 -1.07099 -0.60244 -1.67342 -1.67343 -1.67342s-1.67342 0.60243 -1.67342 1.67342c0 1.071 0.60243 1.67343 1.67342 1.67343Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
  </svg>
);

/* active (highlighted) variants — filled green two-tone */
const IconProfileOn = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path fill="#09bf37" d="M7 14c4.48 0 7 -2.52 7 -7s-2.52 -7 -7 -7 -7 2.52 -7 7 2.52 7 7 7Z" />
    <path fill="#033f0f" fillRule="evenodd" clipRule="evenodd" d="M9.35583 5.26879c0 1.5077 -0.84808 2.35577 -2.35577 2.35577 -1.5077 0 -2.35577 -0.84807 -2.35577 -2.35577 0 -1.50769 0.84807 -2.35577 2.35577 -2.35577 1.50769 0 2.35577 0.84808 2.35577 2.35577ZM7 14c1.85809 0 3.379 -0.4335 4.5228 -1.2605 -0.2798 -0.8666 -0.8042 -1.6385 -1.5151 -2.2195 -0.8489 -0.69388 -1.91161 -1.07293 -3.00803 -1.07293 -1.09642 0 -2.15913 0.37905 -3.00806 1.07293 -0.71077 0.5809 -1.23509 1.3527 -1.51498 2.2191C3.62051 13.5664 5.14162 14 7 14Z" />
  </svg>
);
const IconOrdersOn = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path fill="#033f0f" fillRule="evenodd" clipRule="evenodd" d="M11.3815 0.453191C10.6993 0.433599 9.8002 0.723715 9.1904 1.62846c-0.60245 0.89383 -0.86719 2.30481 -0.49271 4.42259 0.03563 0.20152 0.19048 0.36099 0.39087 0.40253 1.35874 0.28166 2.64264 0.28166 4.00144 0 0.1836 -0.03807 0.3304 -0.17565 0.3804 -0.35638 0.2244 -0.81174 0.3886 -2.05642 0.1918 -3.16923 -0.0989 -0.55941 -0.2948 -1.11861 -0.6517 -1.57113 -0.366 -0.463909 -0.8836 -0.792175 -1.5668 -0.897966 -0.0206 -0.003187 -0.0414 -0.005086 -0.0622 -0.005683Z" />
    <path fill="#09bf37" fillRule="evenodd" clipRule="evenodd" d="M3.7817 0.456157C6.2225 0.183684 8.95872 0.182112 11.4003 0.446628c0.0319 0.003458 0.0629 0.009882 0.0926 0.018992 -1.0736 0.11369 -2.5721 1.31843 -1.72819 6.19277 0.01139 0.09828 0.02297 0.1971 0.03462 0.29646l0.00284 0.02424c0.12357 1.05391 0.25513 2.17601 0.19813 3.21281 -0.05769 1.0495 -0.31075 2.0762 -1.01416 2.8928 -0.04366 0.0506 -0.09704 0.092 -0.15698 0.1217l-0.22185 -0.4481c0.22185 0.4481 0.22161 0.4482 0.22137 0.4484l-0.0005 0.0002 -0.00107 0.0005 -0.00241 0.0012 -0.00593 0.0028 -0.01634 0.0076c-0.01291 0.0059 -0.02987 0.0133 -0.05103 0.0221 -0.04234 0.0176 -0.10148 0.0406 -0.17869 0.0671 -0.15446 0.0529 -0.38106 0.1196 -0.68998 0.1851 -0.61781 0.1309 -1.56454 0.2567 -2.92213 0.2567 -1.37665 0 -2.47384 -0.2049 -3.23247 -0.4126 -0.37928 -0.1039 -0.67406 -0.2085 -0.877076 -0.2887 -0.101521 -0.0401 -0.180145 -0.0741 -0.234967 -0.0989 -0.027413 -0.0124 -0.048882 -0.0225 -0.064294 -0.0299l-0.018564 -0.009 -0.00585 -0.0029 -0.002063 -0.001 -0.000815 -0.0005 -0.000354 -0.0001c-0.000162 -0.0001 -0.000318 -0.0002 0.225859 -0.4461l-0.226177 0.4459c-0.140955 -0.0715 -0.239809 -0.2054 -0.266592 -0.3612 -0.026783 -0.1558 0.021658 -0.315 0.130638 -0.4295 0.452059 -0.4748 0.691475 -1.1722 0.795285 -2.0693 0.10374 -0.89639 0.06487 -1.91484 0.02291 -2.98274l-0.00174 -0.04445c-0.05138 -1.30649 -0.10615 -2.69944 0.16234 -3.86031 0.28031 -1.21193 0.93216 -2.243659 2.31977 -2.68237 0.03102 -0.009807 0.06292 -0.016564 0.09526 -0.020173Z" />
    <path fill="#033f0f" fillRule="evenodd" clipRule="evenodd" d="M3.97925 3.96436c0 -0.34518 0.27982 -0.625 0.625 -0.625h1.91001c0.34518 0 0.625 0.27982 0.625 0.625 0 0.34517 -0.27982 0.625 -0.625 0.625l-1.91001 0c-0.34518 0 -0.625 -0.27983 -0.625 -0.625Zm-0.24292 3.1372c0 -0.34518 0.27982 -0.625 0.625 -0.625l1.91001 0c0.34518 0 0.625 0.27982 0.625 0.625s-0.27982 0.625 -0.625 0.625H4.36133c-0.34518 0 -0.625 -0.27982 -0.625 -0.625Zm0.625 2.51209c-0.34518 0 -0.625 0.27982 -0.625 0.62495 0 0.3452 0.27982 0.625 0.625 0.625h1.91001c0.34518 0 0.625 -0.2798 0.625 -0.625 0 -0.34513 -0.27982 -0.62495 -0.625 -0.62495H4.36133Z" />
  </svg>
);
const IconReportsOn = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path fill="#09bf37" fillRule="evenodd" clipRule="evenodd" d="M7 1.41382c-1.29226 0 -2.55696 0.15241 -3.74305 0.29535 -0.23766 0.02865 -0.47216 0.05691 -0.70309 0.08349 -0.7305 0.08407 -1.32179 0.65946 -1.37729 1.39928 -0.235427 3.13803 -0.235427 6.10165 0 9.23966 0.05528 0.7369 0.64744 1.325 1.39717 1.3853 3.03935 0.2443 5.81317 0.2443 8.85256 0 0.7497 -0.0603 1.3418 -0.6484 1.3971 -1.3853 0.2355 -3.138 0.2355 -6.10162 0 -9.23966 -0.0555 -0.73982 -0.6468 -1.31521 -1.3773 -1.39928 -0.2309 -0.02658 -0.4654 -0.05484 -0.7031 -0.08349C9.55696 1.56623 8.29226 1.41382 7 1.41382Z" />
    <path fill="#033f0f" fillRule="evenodd" clipRule="evenodd" d="M3.82324 1.66723c0 -0.48059 0.16353 -0.887729 0.49577 -1.176157 0.32634 -0.283311 0.78485 -0.4255079 1.32645 -0.4455618 0.24892 -0.0092166 0.44691 -0.0170333 0.60944 -0.0234501C6.62742 0.00735368 6.81368 0 6.99995 0c0.18626 0 0.37252 0.00735368 0.74504 0.022061 0.16253 0.0064169 0.36052 0.0142337 0.60944 0.0234504 0.5416 0.020054 1.00011 0.1622506 1.32645 0.4455616 0.33222 0.288428 0.49572 0.695567 0.49572 1.176157 0 0.48058 -0.1635 0.88772 -0.49572 1.17615 -0.32634 0.28331 -0.78485 0.4255 -1.32645 0.44556 -0.24891 0.00921 -0.4469 0.01703 -0.60943 0.02345 -0.37253 0.0147 -0.55879 0.02206 -0.74506 0.02206 -0.18626 0 -0.37252 -0.00736 -0.74504 -0.02206 -0.16253 -0.00642 -0.36052 -0.01424 -0.60944 -0.02345 -0.5416 -0.02006 -1.0001 -0.16225 -1.32645 -0.44556 -0.33224 -0.28843 -0.49577 -0.69557 -0.49577 -1.17615Z" />
    <path fill="#033f0f" d="M6.46617 11.1834c-0.39251 -0.041 -0.67505 -0.381 -0.6874 -0.7755 -0.00946 -0.3023 -0.01702 -0.60161 -0.02267 -0.89915 -0.30082 -0.00568 -0.60344 -0.0133 -0.90911 -0.02286 -0.39444 -0.01235 -0.73442 -0.29487 -0.77553 -0.68735 -0.04287 -0.40946 -0.04287 -0.8071 0.00001 -1.21656 0.0411 -0.39249 0.38108 -0.67501 0.77552 -0.68735 0.30567 -0.00956 0.60829 -0.01718 0.9091 -0.02286 0.00565 -0.29772 0.01322 -0.59723 0.02268 -0.89973 0.01235 -0.39445 0.29489 -0.73444 0.6874 -0.77553 0.40943 -0.04286 0.80705 -0.04286 1.21648 0 0.3925 0.04109 0.67505 0.38108 0.68739 0.77553 0.00947 0.30261 0.01704 0.60222 0.02269 0.90006 0.29518 0.00564 0.59213 0.01315 0.892 0.02253 0.39444 0.01234 0.73447 0.29486 0.77557 0.68735 0.0428 0.40946 0.0428 0.8071 0 1.21656 -0.0411 0.39248 -0.38113 0.675 -0.77557 0.68735 -0.29988 0.00938 -0.59682 0.01689 -0.89201 0.02253 -0.00565 0.29765 -0.01321 0.59708 -0.02268 0.89948 -0.01234 0.3945 -0.29489 0.7345 -0.68739 0.7755 -0.40943 0.0429 -0.80705 0.0429 -1.21648 0Z" />
  </svg>
);
const IconPaymentsOn = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path fill="#09bf37" fillRule="evenodd" clipRule="evenodd" d="M7 0.998901c-2.52651 0 -3.67984 0.218049 -4.68928 0.408899 -0.16898 0.03194 -0.33393 0.06313 -0.50061 0.0924C0.823348 1.67349 0 2.50572 0 3.57093v6.85817c0 1.0652 0.823349 1.8974 1.81011 2.0707 0.16666 0.0293 0.33158 0.0604 0.50053 0.0924l0.00008 0c1.00944 0.1908 2.16277 0.4089 4.68928 0.4089s3.6798 -0.2181 4.6893 -0.4089l0.0001 0c0.1689 -0.032 0.3338 -0.0631 0.5005 -0.0924C13.1767 12.3265 14 11.4943 14 10.4291V3.3237c0 -0.90738 -0.619 -1.72341 -1.5507 -1.88396C11.3132 1.24398 9.40997 0.998901 7 0.998901Z" />
    <path fill="#033f0f" fillRule="evenodd" clipRule="evenodd" d="M0 4.90295h14V3.3237c0 -0.90738 -0.619 -1.72341 -1.5507 -1.88396C11.3132 1.24398 9.40997 0.998901 7 0.998901c-2.52651 0 -3.67984 0.218049 -4.68928 0.408899 -0.16898 0.03194 -0.33393 0.06313 -0.50061 0.0924C0.823348 1.67349 0 2.50572 0 3.57093v1.33202Zm8.55518 3.69056c-0.34518 0 -0.625 0.27982 -0.625 0.625 0 0.34517 0.27982 0.625 0.625 0.625h2.03252c0.3451 0 0.625 -0.27983 0.625 -0.625 0 -0.34518 -0.2799 -0.625 -0.625 -0.625H8.55518Z" />
  </svg>
);
const IconFamilyOn = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path fill="#033f0f" fillRule="evenodd" clipRule="evenodd" d="M8.45556 5.26786c0 0.93143 -0.52393 1.45535 -1.45536 1.45535s-1.45536 -0.52392 -1.45536 -1.45535c0 -0.93143 0.52393 -1.45536 1.45536 -1.45536s1.45536 0.52393 1.45536 1.45536ZM7 7.08625c1.5528 0 2.76632 1.168 2.5134 2.48973 -0.06498 0.33957 -0.1347 0.67212 -0.20665 0.96672 -0.18464 0.756 -0.4989 1.732 -0.74313 2.454C8.36124 13.595 7.7224 13.9992 7 13.9992s-1.36124 -0.4042 -1.56362 -1.0025c-0.24423 -0.722 -0.55849 -1.698 -0.74313 -2.454 -0.07195 -0.2946 -0.14167 -0.62715 -0.20665 -0.96672C4.23368 8.25425 5.4472 7.08625 7 7.08625Z" />
    <path fill="#09bf37" fillRule="evenodd" clipRule="evenodd" d="M4.58384 3.94262C4.40475 3.98064 4.20991 4 4 4c-1.28 0 -2 -0.72 -2 -2s0.72 -2 2 -2 2 0.72 2 2c0 0.27821 -0.03401 0.52997 -0.1004 0.75363 -0.31158 0.11868 -0.60524 0.29815 -0.86047 0.55338 -0.19288 0.19288 -0.34248 0.40769 -0.45529 0.63561Zm-0.20461 0.57272c-0.12178 -0.00986 -0.24433 -0.01498 -0.36712 -0.01531L3.99965 4.5l-0.01001 0.00002C2.5903 4.50279 1.22143 5.1255 0.659745 6.33083 0.374759 6.94238 0.162866 7.57002 0.0204111 8.22836 -0.118196 8.86892 0.43596 9.42997 1.13113 9.42997h0.39704c0.12398 1.06353 0.28724 2.15933 0.50104 3.13053C2.22045 13.4292 3.05881 14 3.99965 14c0.17515 0 0.34675 -0.0198 0.51129 -0.0576 -0.1048 -0.1665 -0.1923 -0.3484 -0.25887 -0.5452 -0.24555 -0.7258 -0.57493 -1.7455 -0.77335 -2.5579 -0.07864 -0.322 -0.15276 -0.6767 -0.22007 -1.02839 -0.26295 -1.37417 0.36004 -2.50159 1.33398 -3.20022 -0.21234 -0.42064 -0.29801 -0.88695 -0.29801 -1.34283 0 -0.2508 0.02593 -0.50475 0.08461 -0.75252Zm5.10878 9.42806c0.15304 0.0368 0.32211 0.0566 0.50962 0.0566 1.39487 0 1.76897 -1.0966 2.12077 -2.1281 0.0407 -0.1192 0.081 -0.2375 0.1226 -0.3531h0.6723c0.6681 0 1.1808 -0.5538 1.0721 -1.1794 -0.2356 -1.35523 -0.6267 -3.24935 -0.9551 -3.85166C12.4033 5.33782 11.5211 4.5 10 4.5c-0.13084 0 -0.25695 0.0062 -0.37858 0.01826 0.05819 0.24685 0.08391 0.49979 0.08391 0.7496 0 0.45595 -0.08569 0.92234 -0.29811 1.34304 0.97378 0.69865 1.59658 1.82598 1.33368 3.20001 -0.0673 0.35169 -0.1414 0.70639 -0.2201 1.02839 -0.1984 0.8124 -0.52777 1.8321 -0.77332 2.5579 -0.06669 0.1972 -0.1544 0.3794 -0.25947 0.5462Zm-0.0719 -10.00079C9.59521 3.98063 9.79007 4 10 4c1.28 0 2 -0.72 2 -2s-0.72 -2 -2 -2 -2 0.72 -2 2c0 0.27822 0.03402 0.52998 0.10041 0.75365 0.31156 0.11868 0.6052 0.29814 0.86041 0.55336 0.19288 0.19287 0.34248 0.40768 0.45529 0.6356Z" />
  </svg>
);
const IconAddressOn = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path fill="#09bf37" fillRule="evenodd" clipRule="evenodd" d="M6.93722 0C3.80576 0 1.23714 2.5168 1.0172 5.72468c-0.102785 1.49922 0.21676 3.08733 1.15424 4.36982 1.05391 1.4418 2.1306 2.4316 3.78024 3.576 0.63337 0.4393 1.46296 0.4393 2.09633 0 1.64964 -1.1444 2.72629 -2.1342 3.78029 -3.576 0.9374 -1.28249 1.257 -2.8706 1.1542 -4.36982C12.7626 2.5168 10.1939 0 7.06247 0h-0.12525Z" />
    <path fill="#033f0f" fillRule="evenodd" clipRule="evenodd" d="M6.99984 4.30005c-0.58151 0 -1.07112 0.16432 -1.41511 0.50831s-0.50831 0.8336 -0.50831 1.41511c0 0.58152 0.16432 1.07112 0.50831 1.41511s0.8336 0.50832 1.41511 0.50832c0.58151 0 1.07112 -0.16433 1.41511 -0.50832s0.50832 -0.83359 0.50832 -1.41511c0 -0.58151 -0.16433 -1.07112 -0.50832 -1.41511s-0.8336 -0.50831 -1.41511 -0.50831Z" />
  </svg>
);

/* Yoda Longevity bookings (9 Dec 2026): an hourglass, "time and ageing slow down" */
const IconLongevity = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M3 .75h8M3 13.25h8M3.6.75c0 3 3.4 3.9 3.4 6.25S3.6 10.25 3.6 13.25M10.4.75c0 3-3.4 3.9-3.4 6.25s3.4 3.25 3.4 6.25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
  </svg>
);
const IconLongevityOn = () => (
  <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path fill="#09bf37" d="M3.6.75h6.8c0 3-3.4 3.9-3.4 6.25S10.4 10.25 10.4 13.25H3.6c0-3 3.4-3.9 3.4-6.25S3.6 3.75 3.6.75Z" />
    <path d="M3 .75h8M3 13.25h8M5.2 12h3.6" stroke="#033f0f" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.1" />
  </svg>
);

const IconAppointments = () => (
  <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="1.25" y="2.5" width="11.5" height="10.25" rx="2" />
    <path d="M4 1v3M10 1v3M1.5 6h11M4 8.5h2M8 8.5h2M4 10.5h2" />
  </svg>
);

type NavItem = { href: string; label: string; icon: React.ReactNode; iconOn: React.ReactNode; exact?: boolean; portal?: boolean; india?: boolean };
/* "My Health" is an account page again for the launch bridge (2026-10-07): the overview of the
   membership, the two testing visits and results, first in the list. When the standalone product
   ships, MY_HEALTH_HREF points at it and `portal: true` brings back the outbound style. */
const NAV: NavItem[] = [
  { href: MY_HEALTH_HREF, label: "My Health", icon: <IconHealthOn />, iconOn: <IconHealthOn />, exact: true },
  { href: "/account", label: "Profile", icon: <IconProfile />, iconOn: <IconProfileOn />, exact: true },
  { href: "/account/orders", label: "Orders", icon: <IconOrders />, iconOn: <IconOrdersOn />, exact: true },
  { href: "/account/appointments", label: "Appointments", icon: <IconAppointments />, iconOn: <IconAppointments />, india: true },
  { href: "/account/prescriptions", label: "Prescriptions", icon: <IconReports />, iconOn: <IconReportsOn />, india: true },
  { href: "/account/orders/medicines", label: "Medicine orders", icon: <IconOrders />, iconOn: <IconOrdersOn />, india: true },
  { href: "/account/longevity", label: "Longevity", icon: <IconLongevity />, iconOn: <IconLongevityOn />, india: true },
  { href: "/account/reports", label: "Reports", icon: <IconReports />, iconOn: <IconReportsOn /> },
  { href: "/account/transactions", label: "Payments", icon: <IconPayments />, iconOn: <IconPaymentsOn /> },
  { href: "/account/family", label: "Family", icon: <IconFamily />, iconOn: <IconFamilyOn /> },
  { href: "/account/addresses", label: "Addresses", icon: <IconAddress />, iconOn: <IconAddressOn /> },
];

/* per-route chat assistant copy */
const CHAT: Record<string, { summary: string; question: string; answer: string }> = {
  "/account/appointments": { summary: "Manage your consultations and your family’s appointments.", question: "How do I book an appointment?", answer: "Find your specialist, choose a convenient slot and attend your consultation." },
  "/account/prescriptions": { summary: "Prescription documents from completed consultations appear here.", question: "When can I view a prescription?", answer: "Open a completed consultation to view its clinician-issued prescription when available. The current prototype displays sample records only." },
  "/account/orders/medicines": { summary: "Track deliveries, view invoices and reorder your medicines.", question: "Where are my medicine orders?", answer: "Your medicines will show up here once you place an order. Open an order to view its delivery updates and invoice." },
  "/account/myhealth": { summary: "This is your My Health overview — your membership, your included testing visits and where your results are.", question: "How do I book my included visit?", answer: "Tap Book visit. Choose who it is for, home collection or a centre, and a slot. There is nothing to pay: the visit is part of your Premium Membership. It then shows under Orders, and your results land in Reports." },
  "/account/myhealth/visit-2": { summary: "This is your visit 2 plan: a test for each result visit 1 found outside the range. Keep, remove or add tests before you book.", question: "Do I have to book every test?", answer: "No. Untick any parameter or remove a whole test, add it back any time, and add other tests if you like. Your ₹1,000 membership benefit applies to the recheck tests; the summary shows how far your selection is from it. How amounts above ₹1,000 are charged is still being confirmed, and you see it again before you pay." },
  "/account": { summary: "This is your account home — profile, contacts, family, privacy and support all live here.", question: "What can I manage here?", answer: "Update your profile and emergency contact, manage your family circle, and control how your data is used under Consent. Your orders, reports, payments and addresses each have their own tab up top." },
  "/account/longevity": { summary: "Your Yoda Longevity visits are here: how to get ready, changing a time and, after your visit, your results.", question: "Can I change my Horizon time?", answer: "Yes, up to 24 hours before. Open the booking and tap Change time. Less than 24 hours before, call +91 9135 353 535. Cancel up to 48 hours before for a full refund to the way you paid." },
  "/account/orders": { summary: "You can see every test you've booked here, with live status from placed to report-ready.", question: "Where's my most recent order?", answer: "Your latest booking sits at the top of the list with its current step highlighted. Tap Track to follow it, or Reorder to add the same tests to your cart again." },
  "/account/reports": { summary: "All your health reports are here, grouped by specialty and safe to download.", question: "Which report changed most recently?", answer: "Your latest report is pinned at the top. Open any report to see the markers, ranges and how they've trended over time." },
  "/account/transactions": { summary: "Every payment you've made is listed here with method, date and status.", question: "How much have I spent so far?", answer: "Your total spend and this year's amount are in the summary cards up top. Each row links back to the order it paid for." },
  "/account/family": { summary: "Your family circle lives here — add members and share goals and reports.", question: "Who's in my circle?", answer: "You'll see everyone you've added, their relationship and what they can access. Use Add member to invite someone new." },
  "/account/addresses": { summary: "Your saved collection addresses are here, ready for your next home visit.", question: "Can I add a new address?", answer: "Yes — tap Add address to save a new home, work or other location. Your default is used automatically at checkout." },
};

const norm = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);

export default function AccountShell({ children }: { children: React.ReactNode }) {
  const path = norm(usePathname());
  const { country } = useRegion();
  const rootRef = useRef<HTMLDivElement>(null);
  const navHRef = useRef(76);

  // The main site navbar sits above this area; measure it so the sticky tab bar
  // pins right below it (robust to the responsive pill height).
  useEffect(() => {
    const setOffset = () => {
      const hdr = document.querySelector<HTMLElement>("header:not(.topbar)");
      const h = hdr?.offsetHeight ?? 76;
      navHRef.current = h;
      rootRef.current?.style.setProperty("--site-nav-h", `${h}px`);
    };
    const raf = requestAnimationFrame(setOffset);
    window.addEventListener("resize", setOffset);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", setOffset); };
  }, []);

  /* The site header stays in place on these pages too (2026-09-17, user: the navbar must keep a
     stable position; it used to slide away on any downward scroll and back on any upward one). The
     tab bar simply docks under it via --site-nav-h. */

  const isActive = (n: NavItem) => !n.portal && (n.exact ? path === n.href : path === n.href || path.startsWith(n.href + "/"));
  const current = NAV.find(isActive) ?? NAV.find((n) => n.href === "/account")!;
  const chat = CHAT[path] ?? CHAT[current.href] ?? CHAT["/account"];
  const isOrderTracking = path === "/account/orders/medicines/track" || path === "/account/appointments/details";

  return (
    <div className={`mh${path.startsWith("/account/appointments") ? " mh-appointments" : ""}${path === "/account/orders" || path === "/account/orders/" ? " mh-test-orders" : ""}${path.startsWith("/account/orders/medicines") ? " mh-medicine-orders" : ""}`} data-theme="light" ref={rootRef}>
      <div className="acc-shell" style={isOrderTracking ? { gridTemplateColumns: "minmax(0, 1fr)" } : undefined}>
        {!isOrderTracking && <nav className="acc-nav" aria-label="Account sections">
          {NAV.filter((n) => !n.india || country !== "USA").map((n) => {
            if (n.portal) {
              return (
                <a key={n.href} href={n.href} className="acc-nav-link acc-nav-portal" data-portal-link aria-label="My Health portal">
                  {n.icon}
                  <span>{n.label}</span>
                  <svg className="acc-nav-ext" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 3.5h6.5V10M12.5 3.5 4 12" />
                  </svg>
                </a>
              );
            }
            const on = isActive(n);
            return (
              <a key={n.href} href={n.href} className={`acc-nav-link${on ? " is-on" : ""}`} aria-current={on ? "page" : undefined}>
                {on ? n.iconOn : n.icon}
                <span>{n.label}</span>
              </a>
            );
          })}
        </nav>}

        <div className="acc-content">{children}</div>
      </div>

      <ChatAssistant pageKey={current.href} summary={chat.summary} question={chat.question} answer={chat.answer} />
    </div>
  );
}
