import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Capacitor } from "@capacitor/core";
import { signInWithPassword, signUpWithPassword, signInWithGoogle, signInWithApple } from "@/lib/auth";
import { setPostLoginReturn } from "@/lib/pending-trip";
import logo from "@/assets/logo-mark.png";

// Sign in with Apple is offered on iOS only: App Store guideline 4.8 requires it there
// (the app offers Google sign-in); Android and web keep their existing options.
const SHOW_APPLE_SIGN_IN = Capacitor.getPlatform() === "ios";

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean(),
});

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.46H12v4.65h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.57-5.17 3.57-8.82Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.11A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28V6.61H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.39l4.01-3.11Z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.6 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.61l4.01 3.11C6.22 6.88 8.87 4.77 12 4.77Z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.77-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.27-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.42-3.66ZM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.75-.96 2.79 1.02.08 2.05-.52 2.68-1.27Z" />
    </svg>
  );
}

export function AuthDialog({
  open,
  onOpenChange,
  title,
  description,
  defaultTab = "in",
  returnPath,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** Overrides the default heading, e.g. "last step" when a trip is waiting for sign-in. */
  title?: string;
  description?: string;
  /** E-mail tab shown first ("up" = create account, for the guest-trip unlock). */
  defaultTab?: "in" | "up";
  /** Page to come back to after signing in (instead of "My trips"). */
  returnPath?: string;
}) {
  const { t } = useTranslation();

  useEffect(() => {
    if (open && returnPath) setPostLoginReturn(returnPath);
  }, [open, returnPath]);
  const [confirmSent, setConfirmSent] = useState(false);
  // E-mail sign-up sends the user out of the app to confirm their address, so Google comes
  // first and the e-mail forms only show on demand.
  const [showEmail, setShowEmail] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);

  const signUpSchema = z
    .object({
      email: z.string().email(),
      password: z.string().min(6),
      confirmPassword: z.string(),
    })
    .refine((v) => v.password === v.confirmPassword, {
      message: t("auth.errors.passwords_dont_match"),
      path: ["confirmPassword"],
    });

  const signInForm = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "", remember: true },
  });
  const signUpForm = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  const handleOpenChange = (v: boolean) => {
    if (!v) {
      setConfirmSent(false);
      setShowEmail(false);
      signInForm.reset();
      signUpForm.reset();
    }
    onOpenChange(v);
  };

  const onSignIn = signInForm.handleSubmit(async ({ email, password, remember }) => {
    try {
      await signInWithPassword(email, password, remember);
    } catch (err) {
      signInForm.setError("root", { message: err instanceof Error ? err.message : String(err) });
    }
  });

  const onSignUp = signUpForm.handleSubmit(async ({ email, password }) => {
    try {
      const { needsEmailConfirmation } = await signUpWithPassword(email, password);
      if (needsEmailConfirmation) setConfirmSent(true);
      else handleOpenChange(false);
    } catch (err) {
      signUpForm.setError("root", { message: err instanceof Error ? err.message : String(err) });
    }
  });

  const onGoogle = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : String(err));
      setGoogleLoading(false);
    }
  };

  const onApple = async () => {
    setAppleLoading(true);
    try {
      await signInWithApple();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : String(err));
      setAppleLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-md">
        {confirmSent ? (
          <div className="py-4 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <MailCheck className="h-7 w-7" />
            </span>
            <h3 className="mt-4 font-display text-xl">{t("auth.check_email_title")}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t("auth.check_email_body")}</p>
          </div>
        ) : (
          <>
            <DialogHeader>
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-card shadow-soft ring-1 ring-border sm:mx-0">
                <img src={logo} alt="" className="h-7 w-7" />
              </span>
              <DialogTitle>{title ?? t("auth.title")}</DialogTitle>
              <DialogDescription>{description ?? t("auth.subtitle")}</DialogDescription>
            </DialogHeader>

            {SHOW_APPLE_SIGN_IN && (
              <Button
                type="button"
                className="w-full bg-black text-white hover:bg-black/85"
                disabled={appleLoading}
                onClick={onApple}
              >
                {appleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <AppleIcon />}
                {t("auth.continue_with_apple")}
              </Button>
            )}

            <Button type="button" variant="outline" className="w-full" disabled={googleLoading} onClick={onGoogle}>
              {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
              {t("auth.continue_with_google")}
            </Button>

            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-subtle">
              <div className="h-px flex-1 bg-border" />
              {t("auth.or")}
              <div className="h-px flex-1 bg-border" />
            </div>

            {!showEmail ? (
              <Button type="button" variant="ghost" className="w-full" onClick={() => setShowEmail(true)}>
                {t("auth.continue_with_email")}
              </Button>
            ) : (
            <Tabs key={defaultTab} defaultValue={defaultTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="in">{t("auth.sign_in")}</TabsTrigger>
                <TabsTrigger value="up">{t("auth.sign_up")}</TabsTrigger>
              </TabsList>

              <TabsContent value="in">
                <Form {...signInForm}>
                  <form onSubmit={onSignIn} className="space-y-3">
                    <FormField
                      control={signInForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("auth.email")}</FormLabel>
                          <FormControl>
                            <Input type="email" autoComplete="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={signInForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("auth.password")}</FormLabel>
                          <FormControl>
                            <Input type="password" autoComplete="current-password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={signInForm.control}
                      name="remember"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center gap-2 space-y-0">
                          <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
                          </FormControl>
                          <FormLabel className="cursor-pointer font-normal text-sm">
                            {t("auth.remember_me")}
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                    {signInForm.formState.errors.root && (
                      <p className="text-[0.8rem] font-medium text-destructive">
                        {signInForm.formState.errors.root.message}
                      </p>
                    )}
                    <Button type="submit" className="w-full" disabled={signInForm.formState.isSubmitting}>
                      {signInForm.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      {t("auth.sign_in")}
                    </Button>
                  </form>
                </Form>
              </TabsContent>

              <TabsContent value="up">
                <Form {...signUpForm}>
                  <form onSubmit={onSignUp} className="space-y-3">
                    <FormField
                      control={signUpForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("auth.email")}</FormLabel>
                          <FormControl>
                            <Input type="email" autoComplete="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={signUpForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("auth.password")}</FormLabel>
                          <FormControl>
                            <Input type="password" autoComplete="new-password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={signUpForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("auth.confirm_password")}</FormLabel>
                          <FormControl>
                            <Input type="password" autoComplete="new-password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {signUpForm.formState.errors.root && (
                      <p className="text-[0.8rem] font-medium text-destructive">
                        {signUpForm.formState.errors.root.message}
                      </p>
                    )}
                    <Button type="submit" className="w-full" disabled={signUpForm.formState.isSubmitting}>
                      {signUpForm.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      {t("auth.sign_up")}
                    </Button>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
