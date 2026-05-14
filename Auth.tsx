import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { toast } from "sonner";

const Auth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate("/", { replace: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) navigate("/", { replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error(result.error.message ?? "Sign-in failed");
        setLoading(false);
        return;
      }
      if (result.redirected) return; // Browser will redirect to Google
      // Tokens received and session set
      toast.success("Signed in");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-in failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-soft flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-card shadow-elegant border border-border/60 overflow-hidden">
        <div className="bg-gradient-hero text-primary-foreground p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-foreground/15 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl leading-none">Owner access</h1>
            <p className="text-xs text-primary-foreground/80 mt-1">
              Sign in to add or edit entries
            </p>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <Button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full bg-gradient-hero text-primary-foreground font-semibold shadow-elegant"
            size="lg"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.9h5.27c-.23 1.4-1.66 4.1-5.27 4.1-3.17 0-5.76-2.62-5.76-5.85s2.59-5.85 5.76-5.85c1.81 0 3.02.77 3.71 1.43l2.53-2.43C16.79 3.92 14.7 3 12.18 3 7.13 3 3.05 7.07 3.05 12.15s4.08 9.15 9.13 9.15c5.27 0 8.76-3.7 8.76-8.92 0-.6-.07-1.05-.16-1.28z"
              />
            </svg>
            {loading ? "Please wait…" : "Continue with Google"}
          </Button>
          <p className="text-[11px] text-muted-foreground text-center pt-2">
            Visitors can view your entries without signing in.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
