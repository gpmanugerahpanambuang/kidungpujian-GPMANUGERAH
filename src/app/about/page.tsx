import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Church } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 md:px-6 md:py-16">
      <Card className="shadow-lg">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center mb-4">
                <Church className="h-12 w-12 text-secondary"/>
            </div>
          <CardTitle className="text-3xl font-headline text-primary">Tentang Kami</CardTitle>
        </CardHeader>
        <CardContent className="text-lg text-foreground/80 leading-relaxed space-y-4 text-center">
          <p>
            Aplikasi "ANUGERAH" adalah buku kidung pujian digital yang didedikasikan untuk Jemaat GPM Panambuang. 
            Tujuan kami adalah untuk menyediakan akses yang mudah dan cepat ke lagu-lagu pujian yang biasa digunakan dalam ibadah dan persekutuan.
          </p>
          <p>
            Aplikasi ini merupakan persembahan kasih dari, oleh, dan untuk jemaat, sebagai sarana untuk bertumbuh bersama dalam iman melalui pujian dan penyembahan.
          </p>
          <p>
            Tuhan Yesus Memberkati.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
