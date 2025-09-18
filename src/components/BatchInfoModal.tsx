import { XIcon, CopyIcon, CheckIcon } from 'lucide-react';
import { useState } from 'react';

type Props = {
  isOpen: boolean;
  batchNo: string;
  onClose: () => void;
};

export function BatchInfoModal({ isOpen, batchNo, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(batchNo);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="batch-title" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md overflow-hidden shadow-lg">
        <div className="flex items-center justify-between border-b border-neutral-gray/10 p-4 bg-primary/5">
          <h2 id="batch-title" className="text-lg font-semibold text-primary">Batch Created</h2>
          <button onClick={onClose} className="text-neutral-gray hover:text-primary p-1 rounded hover:bg-neutral-gray/10" aria-label="Close">
            <XIcon size={18} />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div className="text-sm text-neutral-gray">Use this batch number for reference:</div>
          <div className="flex items-center gap-2">
            <code className="font-mono text-base bg-neutral-light px-3 py-2 rounded border border-neutral-gray/20 text-primary">
              {batchNo}
            </code>
            <button onClick={copy} className="flex items-center gap-1 text-primary hover:text-primary-light px-2 py-1 rounded hover:bg-primary/10 border border-transparent hover:border-primary/20" aria-label="Copy">
              {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
              <span className="text-xs">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="pt-2 text-xs text-neutral-gray">Click Cancel to close.</div>
        </div>
        <div className="p-4 border-t border-neutral-gray/10 flex justify-end">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg border border-neutral-gray/20 text-neutral-gray hover:bg-neutral-gray/5">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
