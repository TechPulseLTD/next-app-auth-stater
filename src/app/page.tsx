
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div>Auth BoilerPlate</div>
      <div className="flex gap-2">
        <Link href="/login">
          <Button>
            Login
          </Button>
        </Link>
        <Link href="/signup">
          <Button>
            Signup
          </Button>
        </Link>
      </div>
    </div>
  );
}
