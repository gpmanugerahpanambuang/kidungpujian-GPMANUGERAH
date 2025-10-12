'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { downloadBookAsTxt } from '@/lib/utils';
import { downloadBookAsTxt as downloadAction } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Download } from 'lucide-react';

type DownloadButtonProps = {
  bookId: string;
};

export function DownloadButton({ bookId }: DownloadButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleDownload = () => {
    startTransition(async () => {
      const result = await downloadAction(bookId);
      if (result) {
        downloadBookAsTxt(result.content, result.bookName);
        toast({ title: 'Sukses', description: 'Buku sedang diunduh.' });
      } else {
        toast({
          title: 'Gagal Mengunduh',
          description: 'Buku tidak ditemukan atau terjadi kesalahan.',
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
