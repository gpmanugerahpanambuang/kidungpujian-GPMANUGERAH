'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { downloadBookAsTxt } from '@/lib/utils';
import { downloadBookAsTxt as downloadAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Download } from 'lucide-react';

type DownloadButtonProps = {
  bookId: string;
};

export function DownloadButton({ bookId }: DownloadButtonProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleDownload = () => {
    startTransition(async () => {
      try {
        const result = await downloadAction(bookId);
        if (result) {
          downloadBookAsTxt(result.content, result.bookName);
          toast({ title: 'Sukses', description: 'Buku sedang diunduh.' });
        } else {
          throw new Error('Buku tidak ditemukan.');
        }
      } catch (error) {
         toast({
          title: 'Gagal Mengunduh',
          description: 'Terjadi kesalahan saat mempersiapkan file unduhan.',
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <Button onClick={handleDownload} disabled={isPending} variant="outline">
      <Download className="mr-2 h-4 w-4" />
      {isPending ? 'Mempersiapkan...' : 'Download Buku (.txt)'}
    </Button>
  );
}
