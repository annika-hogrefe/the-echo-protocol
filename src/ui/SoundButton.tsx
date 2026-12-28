import { Volume2, VolumeX } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { Button } from './Button';
import { isSoundOn, onSoundChange, setSound } from './sound';

export function SoundButton() {
  const on = useSyncExternalStore(onSoundChange, isSoundOn);
  return (
    <Button className="utility" data-sound-switch aria-pressed={on} onClick={() => setSound(!on)}>
      {on ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}<span className="label">Sound: {on ? 'on' : 'off'}</span>
    </Button>
  );
}
