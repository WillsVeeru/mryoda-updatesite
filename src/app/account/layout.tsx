import type { Metadata } from "next";
import AccountShell from "@/components/account/AccountShell";
// Scoped my-health dashboard styles (everything lives under the `.mh` root, so
// none of this leaks into the marketing pages). Import order mirrors the source
// cascade: base tokens → light theme → components → settings → new-screen extras.
import "./styles/01-base.css";
import "./styles/03-light.css";
import "./styles/05-chat.css";
import "./styles/11-reports.css";
import "./styles/12-family.css";
import "./styles/15-shell-extras.css";
import "./styles/shared-ui.css";
import "./styles/account-extra.css";
import "./styles/16-myhealth.css";
import "./styles/17-feedback.css";
import "./styles/18-myhealth-overview.css";
import "./styles/19-visit2-planner.css";

export const metadata: Metadata = {
  title: { default: "Account", template: "%s · Account · Mr Yoda Health" },
  description: "Your Mr Yoda Health account — profile, orders, reports, payments, family and addresses.",
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div data-canvas="soft">
        <AccountShell>{children}</AccountShell>
      </div>
    </>
  );
}
