<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class ExportController extends Controller
{
    public function exportAll(Request $request)
    {
        $format = $request->query('format', 'excel');
        $status = $request->query('status');

        $query = Order::with('items');
        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }
        $orders = $query->orderBy('createdAt', 'desc')->get();

        if ($format === 'pdf') {
            $pdf = $this->makeOrdersPdf($orders, $status ?: 'all');
            return $this->fileResponse($pdf, 'orders.pdf', 'application/pdf', $request->boolean('inline'));
        }

        $csv = $this->makeOrdersCsv($orders);
        return $this->fileResponse(
            $csv,
            'orders.csv',
            $request->boolean('inline') ? 'text/plain; charset=UTF-8' : 'text/csv; charset=UTF-8',
            $request->boolean('inline')
        );
    }

    public function exportSingle($id, Request $request)
    {
        $format = $request->query('format', 'excel');
        $order = Order::with('items')->findOrFail($id);

        if ($format === 'pdf') {
            $pdf = $this->makeSingleOrderPdf($order);
            return $this->fileResponse($pdf, "order_{$id}.pdf", 'application/pdf', $request->boolean('inline'));
        }

        $csv = $this->makeSingleOrderCsv($order);
        return $this->fileResponse(
            $csv,
            "order_{$id}.csv",
            $request->boolean('inline') ? 'text/plain; charset=UTF-8' : 'text/csv; charset=UTF-8',
            $request->boolean('inline')
        );
    }

    private function fileResponse(string $content, string $filename, string $contentType, bool $inline)
    {
        $disposition = $inline ? 'inline' : 'attachment';

        return response($content)
            ->header('Content-Type', $contentType)
            ->header('Content-Disposition', "{$disposition}; filename=\"{$filename}\"");
    }

    private function makeOrdersCsv(Collection $orders): string
    {
        $rows = [['Customer Name', 'Phone', 'Address', 'COD Amount', 'Product']];
        foreach ($orders as $order) {
            $productSummary = $order->items->map(function ($item) {
                return $item->productName . ' x ' . $item->quantity;
            })->implode(', ');

            $rows[] = [
                $order->name,
                $order->phone,
                $order->address,
                $order->total,
                $productSummary,
            ];
        }

        return $this->csv($rows);
    }

    private function makeSingleOrderCsv(Order $order): string
    {
        $rows = [
            ['Order ID', 'Date', 'Name', 'Phone', 'Address', 'Shipping', 'Subtotal', 'Shipping Cost', 'Total', 'Status'],
            [
                $order->id,
                optional($order->createdAt)->format('Y-m-d H:i:s'),
                $order->name,
                $order->phone,
                $order->address,
                $order->shipping,
                $order->subtotal,
                $order->shippingCost,
                $order->total,
                $order->status,
            ],
            [],
            ['Item', 'Quantity', 'Unit Price', 'Line Total'],
        ];

        foreach ($order->items as $item) {
            $rows[] = [
                $item->productName,
                $item->quantity,
                $item->unitPrice,
                $item->quantity * $item->unitPrice,
            ];
        }

        return $this->csv($rows);
    }

    private function csv(array $rows): string
    {
        $handle = fopen('php://temp', 'r+');
        foreach ($rows as $row) {
            fputcsv($handle, $row);
        }
        rewind($handle);
        $csv = stream_get_contents($handle);
        fclose($handle);

        return "\xEF\xBB\xBF" . $csv;
    }

    private function makeOrdersPdf(Collection $orders, string $status): string
    {
        $lines = [
            'Orders Report (CarryBee Format)',
            'Status: ' . ucfirst($status),
            'Generated: ' . now()->format('Y-m-d H:i'),
            '',
            str_pad('Customer Name', 20) . str_pad('Phone', 15) . str_pad('Address', 30) . str_pad('COD Amount', 12) . 'Product',
            str_repeat('-', 100),
        ];

        foreach ($orders as $order) {
            $productSummary = $order->items->map(function ($item) {
                return $item->productName . ' x' . $item->quantity;
            })->implode(', ');

            $lines[] = str_pad($this->clip($order->name, 18), 20)
                . str_pad($this->clip($order->phone, 13), 15)
                . str_pad($this->clip($order->address, 28), 30)
                . str_pad((string) $order->total, 12)
                . $this->clip($productSummary, 40);
        }

        if ($orders->isEmpty()) {
            $lines[] = 'No orders found.';
        }

        return $this->simplePdf($lines);
    }

    private function makeSingleOrderPdf(Order $order): string
    {
        $lines = [
            'Order #' . $order->id,
            'Date: ' . optional($order->createdAt)->format('Y-m-d H:i'),
            'Customer: ' . $order->name,
            'Phone: ' . $order->phone,
            'Address: ' . $order->address,
            'Shipping: ' . $order->shipping . ' (' . $order->shippingCost . ')',
            'Subtotal: ' . $order->subtotal,
            'Total: ' . $order->total,
            'Status: ' . $order->status,
            '',
            str_pad('Item', 42) . str_pad('Qty', 8) . str_pad('Price', 12) . 'Line Total',
            str_repeat('-', 78),
        ];

        foreach ($order->items as $item) {
            $lines[] = str_pad($this->clip($item->productName, 40), 42)
                . str_pad((string) $item->quantity, 8)
                . str_pad((string) $item->unitPrice, 12)
                . ($item->quantity * $item->unitPrice);
        }

        return $this->simplePdf($lines);
    }

    private function simplePdf(array $lines): string
    {
        $pageLines = array_chunk($lines, 42);
        $objects = [];
        $pagesKids = [];

        $objects[] = '<< /Type /Catalog /Pages 2 0 R >>';
        $objects[] = '';
        $objects[] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';

        foreach ($pageLines as $pageIndex => $linesForPage) {
            $content = "BT\n/F1 10 Tf\n50 790 Td\n14 TL\n";
            foreach ($linesForPage as $lineIndex => $line) {
                if ($lineIndex > 0) {
                    $content .= "T*\n";
                }
                $content .= '(' . $this->pdfEscape($line) . ") Tj\n";
            }
            $content .= "ET\n";

            $contentObjectNumber = count($objects) + 1;
            $objects[] = '<< /Length ' . strlen($content) . " >>\nstream\n" . $content . "endstream";

            $pageObjectNumber = count($objects) + 1;
            $objects[] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents {$contentObjectNumber} 0 R >>";
            $pagesKids[] = "{$pageObjectNumber} 0 R";
        }

        $objects[1] = '<< /Type /Pages /Kids [' . implode(' ', $pagesKids) . '] /Count ' . count($pagesKids) . ' >>';

        return $this->writePdfObjects($objects);
    }

    private function writePdfObjects(array $objects): string
    {
        $pdf = "%PDF-1.4\n";
        $offsets = [0];

        foreach ($objects as $index => $object) {
            $offsets[] = strlen($pdf);
            $objectNumber = $index + 1;
            $pdf .= "{$objectNumber} 0 obj\n{$object}\nendobj\n";
        }

        $xrefOffset = strlen($pdf);
        $pdf .= "xref\n0 " . (count($objects) + 1) . "\n";
        $pdf .= "0000000000 65535 f \n";
        for ($i = 1; $i <= count($objects); $i++) {
            $pdf .= str_pad((string) $offsets[$i], 10, '0', STR_PAD_LEFT) . " 00000 n \n";
        }
        $pdf .= "trailer\n<< /Size " . (count($objects) + 1) . " /Root 1 0 R >>\n";
        $pdf .= "startxref\n{$xrefOffset}\n%%EOF";

        return $pdf;
    }

    private function pdfEscape(string $text): string
    {
        $text = preg_replace('/[^\x09\x0A\x0D\x20-\x7E]/', '?', $text) ?? '';
        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $text);
    }

    private function clip(string $text, int $length): string
    {
        return strlen($text) > $length ? substr($text, 0, $length - 3) . '...' : $text;
    }
}
