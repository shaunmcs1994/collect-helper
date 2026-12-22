import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Delete } from 'lucide-react';
import { cn } from '@/lib/utils';

const PIN_LENGTH = 4;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export default function Auth() {
  const [pin, setPin] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { signInWithPin, user, isLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user && !isLoading) {
      navigate('/');
    }
  }, [user, isLoading, navigate]);

  // Sign in as soon as the last digit is entered
  useEffect(() => {
    if (pin.length !== PIN_LENGTH) return;
    let cancelled = false;
    (async () => {
      setIsSubmitting(true);
      const { error } = await signInWithPin(pin);
      if (cancelled) return;
      if (error) {
        setError(error.message);
        setPin('');
      }
      setIsSubmitting(false);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  const addDigit = useCallback((digit: string) => {
    setError(null);
    setPin((current) => (current.length >= PIN_LENGTH ? current : current + digit));
  }, []);

  const removeDigit = useCallback(() => {
    setPin((current) => (current.length >= PIN_LENGTH ? current : current.slice(0, -1)));
  }, []);

  // Allow typing the PIN on a keyboard too
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) addDigit(e.key);
      else if (e.key === 'Backspace') removeDigit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [addDigit, removeDigit]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-amber-50 to-orange-100">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="text-4xl mb-2">🐝</div>
          <CardTitle className="text-2xl">Buzzy Bee Orders</CardTitle>
          <CardDescription className="text-base">Enter your PIN</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className="flex justify-center gap-4 mb-4"
            role="status"
            aria-label={`${pin.length} of ${PIN_LENGTH} digits entered`}
          >
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'w-5 h-5 rounded-full border-2 border-primary transition-colors',
                  i < pin.length ? 'bg-primary' : 'bg-transparent'
                )}
              />
            ))}
          </div>

          <div className="h-7 mb-2 text-center">
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </span>
            ) : error ? (
              <p className="text-destructive font-semibold" role="alert">{error}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {KEYS.map((key) => (
              <Button
                key={key}
                type="button"
                variant="outline"
                className="h-16 text-2xl font-bold"
                disabled={isSubmitting}
                onClick={() => addDigit(key)}
              >
                {key}
              </Button>
            ))}
            <div />
            <Button
              type="button"
              variant="outline"
              className="h-16 text-2xl font-bold"
              disabled={isSubmitting}
              onClick={() => addDigit('0')}
            >
              0
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-16"
              disabled={isSubmitting || pin.length === 0}
              onClick={removeDigit}
              aria-label="Delete last digit"
            >
              <Delete className="w-7 h-7" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
