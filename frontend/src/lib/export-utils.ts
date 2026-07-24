import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface OrderRow {
  id: string;
  username: string;
  department: string;
  date: string;
  status: string;
  total_price: number;
  note: string | null;
  created_at: string;
}

export function exportOrdersCSV(orders: OrderRow[], filename = '订单明细.csv') {
  const headers = ['订单ID', '用户名', '部门', '日期', '状态', '总价', '备注', '创建时间'];
  const rows = orders.map((o) => [
    o.id,
    o.username,
    o.department,
    o.date,
    o.status,
    o.total_price.toFixed(2),
    o.note || '',
    new Date(o.created_at).toLocaleString('zh-CN'),
  ]);

  // BOM 让 Excel 正确识别 UTF-8
  const bom = '﻿';
  const csv =
    bom +
    [headers, ...rows]
      .map((row) =>
        row.map((cell) => {
          const s = String(cell);
          return s.includes(',') || s.includes('"') || s.includes('\n')
            ? `"${s.replace(/"/g, '""')}"`
            : s;
        }).join(',')
      )
      .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportOrdersPDF(orders: OrderRow[], filename = '订单明细.pdf') {
  const doc = new jsPDF({ orientation: 'landscape' });

  // 标题
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Order Details', 14, 16);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 24);

  autoTable(doc, {
    startY: 32,
    head: [['ID', 'User', 'Dept', 'Date', 'Status', 'Total', 'Note', 'Created']],
    body: orders.map((o) => [
      o.id.slice(0, 8),
      o.username,
      o.department,
      o.date,
      o.status,
      o.total_price.toFixed(2),
      o.note || '',
      new Date(o.created_at).toLocaleString(),
    ]),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [59, 130, 246] },
    alternateRowStyles: { fillColor: [245, 247, 250] },
  });

  doc.save(filename);
}

export function exportSummaryCSV(
  summary: Array<{ dish_name: string; unit: string; total_quantity: number }>,
  date: string,
  filename?: string
) {
  const headers = ['菜品', '单位', '总数量'];
  const rows = summary.map((s) => [s.dish_name, s.unit, String(s.total_quantity)]);

  const bom = '﻿';
  const csv =
    bom +
    [headers, ...rows]
      .map((row) => row.map((c) => (c.includes(',') ? `"${c}"` : c)).join(','))
      .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `当日汇总_${date}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportSummaryPDF(
  summary: Array<{ dish_name: string; unit: string; total_quantity: number }>,
  date: string,
  filename?: string
) {
  const doc = new jsPDF();

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(`Daily Summary - ${date}`, 14, 16);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 24);

  autoTable(doc, {
    startY: 32,
    head: [['Dish', 'Unit', 'Total Qty']],
    body: summary.map((s) => [s.dish_name, s.unit, String(s.total_quantity)]),
    styles: { fontSize: 10, cellPadding: 4 },
    headStyles: { fillColor: [34, 197, 94] },
    alternateRowStyles: { fillColor: [240, 253, 244] },
  });

  doc.save(filename || `summary_${date}.pdf`);
}
