import { useState } from "react";
import Cropper from "react-easy-crop";
import { AlertTriangle, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui";
import { cropToDataURL, type PixelArea } from "@/lib/cropImage";

const card =
  "w-full max-w-[440px] animate-pop-in rounded-card border border-line bg-white px-6 pb-12 pt-12 shadow-[0_4px_16px_rgba(0,0,0,0.06)] sm:px-10";

/** 3f — Crop Photo (After Upload). Square crop area with a circular mask + zoom slider. */
export function CropCard({ src, onCancel, onSave }: { src: string; onCancel: () => void; onSave: (url: string) => void }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<PixelArea | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!area) return;
    setSaving(true);
    onSave(await cropToDataURL(src, area));
  };

  return (
    <section className={card} role="dialog" aria-modal="true" aria-labelledby="crop-title">
      <div className="flex flex-col gap-6">
        <header className="text-center font-inter">
          <h2 id="crop-title" className="text-[20px] font-bold leading-none text-primary">
            Crop your photo
          </h2>
          <p className="mx-auto mt-3 max-w-[300px] text-[13px] leading-[18px] text-muted">
            For best results, use a PNG or JPG image at least 300 × 300px.
          </p>
        </header>

        <div className="relative aspect-square w-full overflow-hidden rounded-field bg-[#1B1A20]">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            objectFit="cover"
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, px) => setArea(px)}
            style={{
              cropAreaStyle: { border: "1.5px solid rgba(255,255,255,0.9)", color: "rgba(0,0,0,0.35)" },
            }}
          />
        </div>

        <label className="flex items-center gap-3 text-faint">
          <ImageIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <span className="sr-only">Zoom</span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="range-slim h-1 w-full cursor-pointer"
          />
          <ImageIcon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="ghost" size="md" onClick={onCancel} className="font-medium text-muted">
            Cancel
          </Button>
          <Button type="button" size="md" onClick={save} loading={saving} disabled={!area}>
            Save Photo
          </Button>
        </div>
      </div>
    </section>
  );
}

/** 3f — Crop Photo (Upload Failed). */
export function UploadFailedCard({ onCancel, onRetry }: { onCancel: () => void; onRetry: () => void }) {
  return (
    <section className={card} role="alertdialog" aria-modal="true" aria-labelledby="fail-title">
      <div className="flex flex-col gap-6">
        <header className="text-center font-inter">
          <h2 id="fail-title" className="text-[20px] font-bold leading-none text-primary">
            Upload failed
          </h2>
          <p className="mt-3 text-[13px] leading-[18px] text-muted">Check your connection and try again.</p>
        </header>
        <div className="grid aspect-square w-full place-items-center rounded-field bg-surface-base">
          <div className="flex flex-col items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink">
              <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </span>
            <span className="font-inter text-[13px] font-medium text-ink">Upload failed</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="ghost" size="md" onClick={onCancel} className="font-medium text-muted">
            Cancel
          </Button>
          <Button type="button" size="md" onClick={onRetry}>
            Try Again
          </Button>
        </div>
      </div>
    </section>
  );
}
