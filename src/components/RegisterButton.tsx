import type { ReactNode } from 'react';
import { REGISTRATION_PAUSE, URLS } from '../data/event';
import { useRegistrationPaused } from '../hooks/useOpenAt';
import { MagneticButton } from './MagneticButton';

type Props = { children: ReactNode; className?: string; variant?: 'tangerine' | 'ink' };

/** Link to the registration form; shows "back soon" without a link while the form is paused. */
export function RegisterButton({ children, ...rest }: Props) {
  const paused = useRegistrationPaused();
  return (
    <MagneticButton href={paused ? undefined : URLS.REGISTRATION_URL} {...rest}>
      {paused ? REGISTRATION_PAUSE.cta : children}
    </MagneticButton>
  );
}
