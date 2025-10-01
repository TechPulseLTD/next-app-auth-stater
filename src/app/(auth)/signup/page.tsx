import SignupForm from "./SignupForm";

export default function SignupPage() {
  return (
    <div className="relative bg-muted bg-cover flex min-h-svh flex-col items-center justify-center p-6 md:p-10"
    style={{ 
      backgroundImage: "url('/signup-bg.jpg')",
      backgroundRepeat: "no-repeat",
     }}
    >
      <div
        className=" w-full max-w-sm md:max-w-3xl rounded-xl overflow-hidden"
        
      >
        <div className="relative z-10 p-6 md:p-10 md:px-40">
        <SignupForm />
        </div>
      </div>
    </div>
  );
}
