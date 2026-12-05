import AudioGiftModal from './AudioGiftModal';

const AUDIO_SOURCE = require('../../assets/audio/day7-song.mp3');

export default function Day7AudioModal({ visible, onClose }) {
  return (
    <AudioGiftModal
      visible={visible}
      onClose={onClose}
      audioSource={AUDIO_SOURCE}
      dayLabel="Regalo del 7 de diciembre"
      title="Ed Sheeran"
      subtitle="Una canción especial para ti"
      iconName="musical-notes"
    />
  );
}
