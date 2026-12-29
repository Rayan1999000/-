(function () {
  function esc(v) { return String(v).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function appName() { return (window.CFG && CFG.app) || "كراوية باك"; }
  function num(v) { return Math.round(v * 10) / 10; }
  // totals row for tables that have production and scrap columns
  function total(t) {
    if (t[1].length < 4 || !t[2].length) return null;
    var p = 0, s = 0;
    t[2].forEach(function (r) { p += r[1]; s += r[2]; });
    var out = ["الإجمالي", num(p), num(s), (p + s ? num(s * 100 / (p + s)) : 0) + "%"];
    while (out.length < t[1].length) out.push("");
    return out;
  }

  var T = [], crc = 0;
  for (var n = 0; n < 256; n++) { crc = n; for (var k = 0; k < 8; k++) crc = crc & 1 ? 0xEDB88320 ^ (crc >>> 1) : crc >>> 1; T[n] = crc >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], dir = [], off = 0, size = 0;
    function le(a) { var b = []; a.forEach(function (x) { for (var i = 0; i < x[1]; i++) b.push((x[0] >>> (8 * i)) & 255); }); return new Uint8Array(b); }
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), c = 0xFFFFFFFF;
      for (var i = 0; i < data.length; i++) c = T[(c ^ data[i]) & 255] ^ (c >>> 8);
      c = (c ^ 0xFFFFFFFF) >>> 0;
      var meta = [[20, 2], [0x800, 2], [0, 2], [0, 2], [33, 2], [c, 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2]];
      var local = le([[0x04034b50, 4]].concat(meta));
      parts.push(local, name, data);
      dir.push(le([[0x02014b50, 4], [20, 2]].concat(meta, [[0, 2], [0, 2], [0, 2], [0, 4], [off, 4]])), name);
      off += local.length + name.length + data.length;
    });
    dir.forEach(function (d) { size += d.length; });
    return new Blob(parts.concat(dir, le([[0x06054b50, 4], [0, 4], [files.length, 2], [files.length, 2], [size, 4], [off, 4], [0, 2]])), { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }

  // style ids: 1 title, 2 subtitle, 3 section, 4 header, 5 text, 6 number, 7 percent, 8 zebra text, 9 zebra number, 10 zebra percent, 11 total text, 12 total number, 13 total percent, 14 card label, 15 card value, 16 card percent
  function styles() {
    function font(sz, color, b) { return "<font>" + (b ? "<b/>" : "") + '<sz val="' + sz + '"/><color rgb="FF' + color + '"/><name val="Arial"/></font>'; }
    function fill(c) { return '<fill><patternFill patternType="solid"><fgColor rgb="FF' + c + '"/></patternFill></fill>'; }
    function xf(f, fi, b, fmt) { return '<xf numFmtId="' + fmt + '" fontId="' + f + '" fillId="' + fi + '" borderId="' + b + '" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1" readingOrder="2"/></xf>'; }
    var side = function (s) { return "<" + s + ' style="thin"><color rgb="FFD5DEE8"/></' + s + ">"; };
    var x = [xf(0, 0, 0, 0), xf(1, 2, 0, 0), xf(2, 3, 0, 0), xf(3, 0, 0, 0), xf(4, 2, 1, 0),
      xf(0, 0, 1, 0), xf(0, 0, 1, 164), xf(0, 0, 1, 165), xf(0, 4, 1, 0), xf(0, 4, 1, 164), xf(0, 4, 1, 165),
      xf(5, 3, 1, 0), xf(5, 3, 1, 164), xf(5, 3, 1, 165), xf(2, 3, 1, 0), xf(6, 3, 1, 164), xf(6, 3, 1, 165)];
    return '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.0"/><numFmt numFmtId="165" formatCode="0.0%"/></numFmts>' +
      '<fonts count="7">' + font(11, "0F172A") + font(18, "FFFFFF", 1) + font(11, "0F766E", 1) + font(13, "0F766E", 1) + font(11, "FFFFFF", 1) + font(11, "0F172A", 1) + font(16, "0F172A", 1) + "</fonts>" +
      '<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' + fill("0F766E") + fill("E6F4F2") + fill("F8FAFC") + "</fills>" +
      '<borders count="2"><border/><border>' + side("left") + side("right") + side("top") + side("bottom") + "</border></borders>" +
      '<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="' + x.length + '">' + x.join("") + "</cellXfs></styleSheet>";
  }

  function xlsx(D, title, date) {
    var rows = [], merges = [], COLS = "ABCDE";
    function add(cells, height) {
      var r = rows.length + 1;
      rows.push('<row r="' + r + '"' + (height ? ' ht="' + height + '" customHeight="1"' : "") + ">" + cells.map(function (c, i) {
        var ref = COLS[i] + r, v = c[0], s = c[1];
        if (typeof v === "number") return '<c r="' + ref + '" s="' + s + '"><v>' + v + "</v></c>";
        return '<c r="' + ref + '" s="' + s + '" t="inlineStr"><is><t>' + esc(v) + "</t></is></c>";
      }).join("") + "</row>");
      return r;
    }
    function wide(text, style, height) {
      var r = add([0, 1, 2, 3, 4].map(function (i) { return [i ? "" : text, style]; }), height);
      merges.push("A" + r + ":E" + r);
    }
    function pc(v) { return typeof v === "string" && /^[\d.]+%$/.test(v); }
    wide(appName() + " — " + title, 1, 36);
    wide("تاريخ التقرير: " + date, 2, 22);
    add([], 8);
    // summary cards: label row then value row (the last card spans D:E)
    var lr = add([0, 1, 2, 3, 3].map(function (j, i) { return [i < 4 ? D.sum[j][0] : "", 14]; }), 22);
    var vr = add([0, 1, 2, 3, 3].map(function (j, i) {
      var v = i < 4 ? D.sum[j][1] : "";
      return pc(v) ? [parseFloat(v) / 100, 16] : [v, 15];
    }), 30);
    merges.push("D" + lr + ":E" + lr, "D" + vr + ":E" + vr);
    D.tables.forEach(function (t) {
      add([], 12);
      wide(t[0], 3, 24);
      if (!t[2].length) return wide("مفيش بيانات في الفترة دي", 5, 22);
      add(t[1].map(function (h) { return [h, 4]; }), 22);
      function line(r, base) {
        add(r.map(function (v) { return pc(v) ? [parseFloat(v) / 100, base + 2] : [v, typeof v === "number" ? base + 1 : base]; }), 20);
      }
      t[2].forEach(function (r, i) { line(r, i % 2 ? 8 : 5); });
      var tot = total(t);
      if (tot) line(tot, 11);
    });
    var M = "http://schemas.openxmlformats.org/", R = M + "officeDocument/2006/relationships";
    var sheet = '<worksheet xmlns="' + M + 'spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" rightToLeft="1" showGridLines="0"/></sheetViews><sheetFormatPr defaultRowHeight="18"/>' +
      '<cols><col min="1" max="1" width="28" customWidth="1"/><col min="2" max="5" width="16" customWidth="1"/></cols><sheetData>' + rows.join("") + "</sheetData>" +
      '<mergeCells count="' + merges.length + '">' + merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join("") + "</mergeCells>" +
      '<printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>';
    var ct = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
    function rels(list) { return '<Relationships xmlns="' + M + 'package/2006/relationships">' + list.map(function (x, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + R + "/" + x[0] + '" Target="' + x[1] + '"/>'; }).join("") + "</Relationships>"; }
    return zip([
      ["[Content_Types].xml", '<Types xmlns="' + M + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + ct + 'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="' + ct + 'worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="' + ct + 'styles+xml"/></Types>'],
      ["_rels/.rels", rels([["officeDocument", "xl/workbook.xml"]])],
      ["xl/workbook.xml", '<workbook xmlns="' + M + 'spreadsheetml/2006/main" xmlns:r="' + R + '"><sheets><sheet name="التقرير" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ["xl/_rels/workbook.xml.rels", rels([["worksheet", "worksheets/sheet1.xml"], ["styles", "styles.xml"]])],
      ["xl/styles.xml", styles()],
      ["xl/worksheets/sheet1.xml", sheet]
    ]);
  }

  var css = document.createElement("style");
  css.textContent = "#rpdoc{display:none}@media print{@page{size:A4;margin:12mm}html,body{background:#fff!important;margin:0!important;padding:0!important}html body.rp-print>*{display:none!important}html body.rp-print>#rpdoc#rpdoc{display:block!important}#rpdoc{direction:rtl;font-family:Cairo,Arial,sans-serif;color:#0f172a;-webkit-print-color-adjust:exact;print-color-adjust:exact}#rpdoc .top{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-radius:10px;background:#0f766e;color:#fff}#rpdoc h1{margin:0;font-size:20pt}#rpdoc .top div{font-size:11pt;text-align:left}#rpdoc .cards{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}#rpdoc .cards div{border:1px solid #cfe3e0;border-radius:8px;background:#e6f4f2;text-align:center;padding:8px;font-size:9pt;color:#0f766e}#rpdoc .cards b{display:block;font-size:16pt;color:#0f172a}#rpdoc h2{margin:16px 0 6px;font-size:12pt;color:#0f766e;break-after:avoid}#rpdoc table{width:100%;border-collapse:collapse;font-size:10pt;text-align:center}#rpdoc thead{display:table-header-group}#rpdoc tr{break-inside:avoid}#rpdoc th{background:#0f766e;color:#fff}#rpdoc th,#rpdoc td{border:1px solid #d5dee8;padding:6px 8px}#rpdoc tbody tr:nth-child(even){background:#f8fafc}#rpdoc tr.sum{background:#e6f4f2!important;font-weight:700}#rpdoc p{margin:0;font-size:10pt;color:#64748b}}";
  document.head.appendChild(css);
  var doc = document.createElement("div");
  doc.id = "rpdoc";
  document.body.appendChild(doc);
  function row(r, tag, cls) { return "<tr" + (cls ? ' class="' + cls + '"' : "") + ">" + r.map(function (c) { return "<" + tag + "><bdi>" + esc(c) + "</bdi></" + tag + ">"; }).join("") + "</tr>"; }
  addEventListener("afterprint", function () { document.body.classList.remove("rp-print"); });

  window.rpExport = {
    build: xlsx,
    xls: function (D, title, date) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(xlsx(D, title, date));
      a.download = "karawia-" + date + "-" + title.replace(/ /g, "-") + ".xlsx";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
    },
    pdf: function (D, title, date) {
      doc.innerHTML = '<div class="top"><h1>' + esc(appName()) + "</h1><div>" + esc(title) + "<br><bdi>" + esc(date) + "</bdi></div></div>" +
        '<div class="cards">' + D.sum.map(function (x) { return "<div>" + esc(x[0]) + "<b><bdi>" + esc(x[1]) + "</bdi></b></div>"; }).join("") + "</div>" +
        D.tables.map(function (t) {
          var tot = total(t);
          return "<h2>" + esc(t[0]) + "</h2>" + (t[2].length ? "<table><thead>" + row(t[1], "th") + "</thead><tbody>" + t[2].map(function (r) { return row(r, "td"); }).join("") + (tot ? row(tot, "td", "sum") : "") + "</tbody></table>" : "<p>مفيش بيانات في الفترة دي</p>");
        }).join("");
      document.body.classList.add("rp-print");
      window.print();
    }
  };
})();
