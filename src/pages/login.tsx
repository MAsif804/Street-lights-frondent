// import { login } from "@/apis/auth";
import { Button } from "@/components/ui/button";
import SpinnerMini from "@/components/ui/spinner-mini";
import { useAuth } from "@/contexts/AuthContext";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
const DUMMY_CREDENTIALS = {
  email: "admin@inlights.ai",
  password: "InLights@321",
};

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuthenticated } = useAuth();

  // const { setAuthenticated } = useAuth();

  // const handleLogin = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   setIsLoading(true);
  //   try {
  //     const response = await login({
  //       email,
  //       password,
  //     })
  //     if (!response.access_token) throw new Error("Login failed");
  //     sessionStorage.setItem("accessToken", response.access_token);
  //     setAuthenticated(true); // Set authentication state in context
  //     toast.success("Login successful");
  //     // Redirect to the page they tried to visit or dashboard
  //     const from = "/compliance/frameworks";
  //     navigate(from, { replace: true });
  //     // else if (data?.status === "not-found") {
  //     //   toast.error(data.message);
  //     // } else if (data?.status === "wrong-password") {
  //     //   toast.error(data.message);
  //     // } else {
  //     //   toast.error(data.message);
  //     // }ss
  //   } catch (error) {
  //     console.error(error);
  //     toast.error("Login failed, make sure email and password are correct.");
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  // Dummy credentials for frontend-only authentication


 const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    try {
      // Validate against dummy credentials
      if (
        email === DUMMY_CREDENTIALS.email &&
        password === DUMMY_CREDENTIALS.password
      ) {
        // Create a dummy access token
        const dummyToken = btoa(`${email}:${Date.now()}`);
        
        // Store token in sessionStorage
        sessionStorage.setItem("accessToken", dummyToken);
        
        // Update auth context
        setAuthenticated(true);
        
        // Show success message
        toast.success("Login successful");
        
        // Redirect to dashboard/home
        navigate("/dashboard", { replace: true });
      } else {
        // Invalid credentials
        toast.error("Invalid email or password");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred during login");
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="flex min-h-screen w-full items-center justify-center">
      <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8">
        <div className="rounded-lg border border-gray-200 bg-white p-10 sm:mx-auto sm:w-full sm:max-w-md">
          <img alt="InLights" src="/inlights-logo.png" className="mx-auto w-auto h-auto" />
          <h2 className="mt-6 text-center text-2xl/9 font-bold tracking-tight text-gray-900">
            Sign in to your account
          </h2>
          <form onSubmit={handleLogin} className="mt-10 space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm/6 font-medium text-gray-900">
                Email address
              </label>
              <div className="mt-2">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-[#0587A2] sm:text-sm/6"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm/6 font-medium text-gray-900">
                  Password
                </label>
                {/* <div className="text-sm">
                  <a href="#" className="font-semibold text-[#0587A2] hover:text-[#0587A2]/80">
                    Forgot password?
                  </a>
                </div> */}
              </div>
              <div className="relative mt-2">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="blologck w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-[#0587A2] sm:text-sm/6"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <Button
                type="submit"
                className="flex w-full justify-center bg-[#0587A2] text-[14px]/[24px] font-semibold text-white hover:bg-[#0587A2]/80"
              >
                {isLoading ? <SpinnerMini /> : "Sign in"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
