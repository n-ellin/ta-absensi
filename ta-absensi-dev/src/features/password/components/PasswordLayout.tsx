import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import logo from "@/assets/e-absensi-logo.svg";
import MainLayout from "@/components/layout/MainLayout";
import { Stepper } from "@/components/ui/Stepper";
import { PASSWORD_FLOWS, PASSWORD_FLOW_STEPS } from "../config/passwordFlow";
import type { PasswordFlow } from "../interface";
import "./PasswordLayout.css";

interface Props {
  flow: PasswordFlow;
  step: number;
  children: ReactNode;
}

export function PasswordLayout({ flow, step, children }: Props) {
  const change = flow === "change";
  const config = PASSWORD_FLOWS[flow];
  const steps = change ? ["Kirim Verifikasi", ...PASSWORD_FLOW_STEPS.slice(1)] : PASSWORD_FLOW_STEPS;
  const content = (
    <div className={`password-flow password-${flow} stage-${step}`}>
      {!change && step < 3 && (
        <div className="password-mobile">
          {step === 0 && <div><img src={logo} height="59" alt="" />E- Absensi</div>}
          <Link to={step === 0 ? config.exitPath : config.paths.start}>
            <ArrowLeft size={16} /> Kembali
          </Link>
        </div>
      )}
      <div className="password-panel">
        <Stepper steps={steps} currentStep={step} />
        <div className="password-body">{children}</div>
      </div>
    </div>
  );
  return change ? (
    <MainLayout breadcrumb={["Pengaturan Akun", "Ganti Kata Sandi"]} mobileBack={step === 0 || step === 3 ? config.exitPath : config.paths.start}>{content}</MainLayout>
  ) : <main>{content}</main>;
}
