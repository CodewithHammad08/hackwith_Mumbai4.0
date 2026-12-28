import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { bgmAudio } from "../utils/bgmAudio";

const AudioToggle = () => {
  const [audioState, setAudioState] = useState(() => bgmAudio.getState());

  useEffect(() => {
    return bgmAudio.subscribe(setAudioState);
  }, []);

  const { isPlaying } = audioState;

  return (
    <button
      type="button"
      data-bgm-toggle="true"
      onClick={() => bgmAudio.toggle()}
      aria-pressed={isPlaying}
      title={
        isPlaying
          ? "Mute Background Soundtrack (Welcome To Los Santos)"
          : "Play Background Soundtrack (Welcome To Los Santos)"
      }
      className="flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] xl:min-h-[44px] xl:min-w-[44px] px-3 py-2 rounded-full bg-black/60 hover:bg-black/90 border border-neutral-700 text-xs font-bold text-gray-300 transition-colors cursor-pointer"
    >
      {isPlaying ? (
        <>
          <Volume2 className="w-3.5 h-3.5 text-pink animate-pulse" />
          <span className="hidden sm:inline lg:hidden xl:inline text-pink">OST ON</span>
        </>
      ) : (
        <>
          <VolumeX className="w-3.5 h-3.5 text-gray-400" />
          <span className="hidden sm:inline lg:hidden xl:inline text-gray-400">AUDIO</span>
        </>
      )}
    </button>
  );
};

export default AudioToggle;
