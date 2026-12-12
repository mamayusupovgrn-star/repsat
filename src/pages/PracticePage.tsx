import { useRunStarter } from "../components/app/useRunStarter";
import { ModulePicker } from "../components/home/ModulePicker";

export function PracticePage() {
  const { runs, start, resumeBanner, dialogs } = useRunStarter();

  return (
    <>
      {resumeBanner}
      <div className="a-page">
        <ModulePicker onStartModule={start} runs={runs} />
      </div>
      {dialogs}
    </>
  );
}
