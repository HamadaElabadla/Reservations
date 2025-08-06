using QRCoder;

namespace Reservations.Models
{
    public class QrCode
    {
        //https://github.com/codebude/QRCoder

        //هنا قمنا بارجاع byte[] مباشرة بدلا من Bitmap
        public byte[] QRCodeGenerate(string text)
        {
            QRCodeGenerator qrGenerator = new QRCodeGenerator();
            QRCodeData qrCodeData = qrGenerator.CreateQrCode(text, QRCodeGenerator.ECCLevel.Q);
            //QRCode qrCode = new QRCode(qrCodeData);
            // هنا قمنا بعتعديل الكلاس المستخدم لان التحديث الجديد لا يدعم qrcode
            var pngQrCode = new PngByteQRCode(qrCodeData);
            byte[] qrCodeImage = pngQrCode.GetGraphic(20);
            return qrCodeImage;
        }
    }
}
