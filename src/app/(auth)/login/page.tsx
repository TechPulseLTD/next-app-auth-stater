import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <div className="relative bg-muted bg-cover flex min-h-svh flex-col items-center justify-center p-6 md:p-10"
    style={{ 
      backgroundImage: "url('/login-bg.jpg')",
      backgroundRepeat: "no-repeat",
     }}
    >
      <div
        className=" w-full max-w-sm md:max-w-3xl rounded-xl overflow-hidden"
        
      >
        {/* Overlay for readability */}
        {/* <div className="absolute inset-0 bg-black/40" /> */}

        <div className="relative z-10 p-6 md:p-10 md:px-40">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
