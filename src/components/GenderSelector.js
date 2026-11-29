import Ionicons from '@expo/vector-icons/Ionicons';

import AnimatedIconButton from './AnimatedIconButton';

export default function GenderSelector({ value, onChange }) {
  const isMale = value === 'male';

  return (
    <AnimatedIconButton

      accessibilityLabel={isMale ? 'Seçili cinsiyet: Erkek' : 'Seçili cinsiyet: Kadın'}
      accessibilityHint={isMale ? 'Kadın seçeneğine geçer' : 'Erkek seçeneğine geçer'}
      onPress={() => onChange(isMale ? 'female' : 'male')}
    >
      <Ionicons name={value} size={26} color="#FFFFFF" />
    </AnimatedIconButton>
  );
}
