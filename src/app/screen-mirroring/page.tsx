import ScreenMirroring from '@/components/ScreenMirroring';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ScreenMirroringPage() {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Screen Mirroring</CardTitle>
        </CardHeader>
        <CardContent>
          <ScreenMirroring />
        </CardContent>
      </Card>
    </div>
  );
}
