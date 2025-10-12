import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle } from "lucide-react";
import Link from "next/link";

export default function ContactPage() {
  const adminWhatsappNumber = "6281234567890"; // Ganti dengan nomor WhatsApp admin yang sebenarnya

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12 md:px-6 md:py-16">
      <Card className="shadow-lg text-center">
        <CardHeader>
          <div className="flex justify-center items-center mb-4">
            <MessageCircle className="h-12 w-12 text-secondary"/>
          </div>
          <CardTitle className="text-3xl font-headline text-primary">Hubungi Kami</CardTitle>
          <CardDescription>
            Punya pertanyaan atau masukan? Silakan hubungi admin.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/80 mb-6">
            Untuk bantuan teknis, laporan kesalahan, atau saran pengembangan aplikasi, Anda dapat menghubungi admin secara langsung melalui WhatsApp.
          </p>
          <Button asChild size="lg" className="bg-green-600 hover:bg-green-700 text-white">
            <Link href={`https://wa.me/${adminWhatsappNumber}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="mr-2 h-5 w-5" />
              Chat via WhatsApp
            </Link>
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            (Nomor WhatsApp hanya untuk keperluan teknis aplikasi)
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
