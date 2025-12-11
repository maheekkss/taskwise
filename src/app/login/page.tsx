'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useUser } from '@/firebase';
import { GoogleLoginButton } from '@/components/auth/google-login-button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Logo } from '@/components/icons/logo';

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const loginImage = PlaceHolderImages.find((img) => img.id === 'login-hero');

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || (!isUserLoading && user)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        {/* Optional: Add a spinner or loading component */}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4 md:p-8">
        <div className="max-w-md text-center">
          <div className="mb-8 flex items-center justify-center gap-2">
            <Logo className="h-10 w-10 text-primary" />
            <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground">
              TaskWise
            </h1>
          </div>
          <p className="mb-8 text-lg text-muted-foreground">
            Organize your life, one task at a time. Log in to get started.
          </p>
          <GoogleLoginButton />
          <p className="mt-8 px-8 text-center text-sm text-muted-foreground">
            By clicking continue, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
      <div className="relative hidden flex-1 lg:block">
        {loginImage && (
          <Image
            src={loginImage.imageUrl}
            alt={loginImage.description}
            data-ai-hint={loginImage.imageHint}
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
      </div>
    </div>
  );
}
