"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import {
  Download,
  FileSpreadsheet,
  Upload,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { formatBRL } from "@/lib/utils";
import type { Product } from "@/types/database";

interface SpreadsheetManagerProps {
  products: Product[];
  onRefresh: () => Promise<void>;
}

interface ParsedRow {
  sku: string;
  name: string;
  description: string;
  price: number;
  category: string;
  sizes: string[];
  image_url: string;
  in_stock: boolean;
  featured: boolean;
  valid: boolean;
  error?: string;
}

const TEMPLATE_COLUMNS = [
  "sku",
  "name",
  "description",
  "price",
  "category",
  "sizes",
  "image_url",
  "in_stock",
  "featured",
];

function parseBooleanCell(val: unknown, fallback: boolean): boolean {
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val === 1;
  if (typeof val === "string") {
    const clean = val.trim().toLowerCase();
    if (["true", "sim", "s", "1", "yes"].includes(clean)) return true;
    if (["false", "não", "nao", "n", "0", "no"].includes(clean)) return false;
  }
  return fallback;
}

export function SpreadsheetManager({
  products,
  onRefresh,
}: SpreadsheetManagerProps) {
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [importMode, setImportMode] = useState<"upsert" | "replace">("upsert");
  const [confirmReplaceChecked, setConfirmReplaceChecked] = useState(false);
  const [importing, setImporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleExportCurrent = () => {
    const rows = products.map((p) => ({
      sku: p.sku,
      name: p.name,
      description: p.description ?? "",
      price: p.price,
      category: p.category,
      sizes: (p.sizes ?? []).join(","),
      image_url: p.image_url ?? "",
      in_stock: p.in_stock,
      featured: p.featured,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows, {
      header: TEMPLATE_COLUMNS,
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Produtos");
    XLSX.writeFile(
      workbook,
      `misterius-produtos-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  const handleDownloadTemplate = () => {
    const worksheet = XLSX.utils.aoa_to_sheet([
      TEMPLATE_COLUMNS,
      [
        "MIS-CONJ-099",
        "Conjunto Exemplo Lavanda",
        "Renda delicada com toque macio.",
        139.9,
        "Conjuntos",
        "P,M,G,GG",
        "",
        true,
        false,
      ],
    ]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Modelo");
    XLSX.writeFile(workbook, "misterius-planilha-modelo.xlsx");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setStatusMessage(null);
    setConfirmReplaceChecked(false);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        firstSheet,
        { defval: "" }
      );

      const normalized: ParsedRow[] = rawRows.map((row) => {
        const sku = String(row.sku ?? "").trim();
        const name = String(row.name ?? "").trim();
        const priceNum = Number(
          String(row.price ?? "")
            .replace(",", ".")
            .trim()
        );
        const category = String(row.category ?? "Conjuntos").trim();
        const sizesRaw = String(row.sizes ?? "P,M,G");
        const sizes = sizesRaw
          .split(/[,;|]/)
          .map((s) => s.trim())
          .filter(Boolean);

        let error: string | undefined;
        if (!sku) error = "SKU obrigatório";
        else if (!name) error = "Nome obrigatório";
        else if (Number.isNaN(priceNum) || priceNum < 0)
          error = "Preço inválido";

        return {
          sku,
          name,
          description: String(row.description ?? "").trim(),
          price: Number.isNaN(priceNum) ? 0 : priceNum,
          category,
          sizes: sizes.length > 0 ? sizes : ["Único"],
          image_url: String(row.image_url ?? "").trim(),
          in_stock: parseBooleanCell(row.in_stock, true),
          featured: parseBooleanCell(row.featured, false),
          valid: !error,
          error,
        };
      });

      setParsedRows(normalized);
    } catch {
      setStatusMessage({
        type: "error",
        text: "Não foi possível ler o arquivo. Envie um .xlsx ou .csv válido.",
      });
    }
  };

  const validRows = parsedRows.filter((r) => r.valid);

  const handleConfirmImport = async () => {
    if (validRows.length === 0) return;
    if (importMode === "replace" && !confirmReplaceChecked) return;

    setImporting(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/admin/import-products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: importMode,
          confirmReplace: confirmReplaceChecked,
          rows: validRows,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao importar produtos.");
      }

      setStatusMessage({
        type: "success",
        text:
          importMode === "replace"
            ? `Base substituída com sucesso! ${data.count} produtos importados.`
            : `Importação concluída! ${data.count} produtos adicionados/atualizados.`,
      });
      setParsedRows([]);
      setFileName("");
      setConfirmReplaceChecked(false);
      await onRefresh();
    } catch (err) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Falha ao processar importação.",
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Exportação */}
      <div className="rounded-3xl border border-[#DDCCF2] bg-white/80 p-6">
        <span className="label-spaced text-[10px] text-[#6A2FA0]">
          Exportar dados
        </span>
        <h3 className="mt-1 font-serif text-2xl text-[#2B1445]">
          Exportar base ou baixar planilha modelo
        </h3>
        <p className="mt-1 text-xs text-[#2B1445]/75">
          Colunas padrão: <code>{TEMPLATE_COLUMNS.join(", ")}</code>
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportCurrent}
            className="inline-flex items-center gap-2 rounded-full bg-[#6A2FA0] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-[#F4EEFB] hover:bg-[#2B1445]"
          >
            <Download size={15} />
            Exportar base atual (.xlsx)
          </button>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-2 rounded-full border border-[#6A2FA0] bg-white px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-[#6A2FA0] hover:bg-[#DDCCF2]/40"
          >
            <FileSpreadsheet size={15} />
            Baixar Planilha Modelo
          </button>
        </div>
      </div>

      {/* Importação */}
      <div className="rounded-3xl border border-[#DDCCF2] bg-white/80 p-6">
        <span className="label-spaced text-[10px] text-[#6A2FA0]">
          Importar planilha (.xlsx ou .csv)
        </span>
        <h3 className="mt-1 font-serif text-2xl text-[#2B1445]">
          Atualizar catálogo em lote
        </h3>

        {statusMessage && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-2xl p-4 text-xs ${
              statusMessage.type === "success"
                ? "border border-[#6A2FA0]/30 bg-[#DDCCF2]/50 text-[#2B1445]"
                : "border border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <CheckCircle2 size={16} />
            {statusMessage.text}
          </div>
        )}

        <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#6A2FA0]/40 bg-[#F4EEFB]/60 px-6 py-8 text-center transition-colors hover:border-[#6A2FA0] hover:bg-[#DDCCF2]/30">
          <Upload size={24} className="text-[#6A2FA0]" />
          <span className="mt-2 text-xs font-medium text-[#2B1445]">
            {fileName
              ? `Arquivo selecionado: ${fileName}`
              : "Clique para selecionar um arquivo .xlsx ou .csv"}
          </span>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>

        {parsedRows.length > 0 && (
          <div className="mt-6 space-y-6">
            {/* Pré-visualização */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#2B1445]">
                Pré-visualização ({validRows.length} válidas de{" "}
                {parsedRows.length} linhas)
              </h4>

              <div className="mt-3 max-h-64 overflow-auto rounded-2xl border border-[#DDCCF2]">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-[#DDCCF2]/80 text-[10px] uppercase tracking-[0.15em]">
                    <tr>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">SKU</th>
                      <th className="px-3 py-2">Nome</th>
                      <th className="px-3 py-2">Categoria</th>
                      <th className="px-3 py-2">Preço</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDCCF2]/50 bg-white">
                    {parsedRows.map((row, idx) => (
                      <tr
                        key={idx}
                        className={row.valid ? "" : "bg-red-50/70"}
                      >
                        <td className="px-3 py-2">
                          {row.valid ? (
                            <span className="text-[#6A2FA0] font-medium">
                              OK
                            </span>
                          ) : (
                            <span className="text-red-600 font-medium">
                              {row.error}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-mono text-[11px]">
                          {row.sku}
                        </td>
                        <td className="px-3 py-2">{row.name}</td>
                        <td className="px-3 py-2">{row.category}</td>
                        <td className="px-3 py-2">{formatBRL(row.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Duas opções explícitas */}
            <div className="space-y-3">
              <span className="label-spaced text-[10px] text-[#2B1445]/80">
                Escolha o modo de importação antes de confirmar:
              </span>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#DDCCF2] bg-[#F4EEFB]/60 p-4">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === "upsert"}
                  onChange={() => {
                    setImportMode("upsert");
                    setConfirmReplaceChecked(false);
                  }}
                  className="mt-1 accent-[#6A2FA0]"
                />
                <div>
                  <span className="block text-xs font-semibold text-[#2B1445]">
                    Opção 1 — Adicionar / Atualizar Produtos (Upsert)
                  </span>
                  <span className="text-xs text-[#2B1445]/75">
                    Adiciona novos produtos da planilha à base existente e
                    atualiza os que já possuem o mesmo SKU, mantendo os demais
                    intactos.
                  </span>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-red-200 bg-red-50/50 p-4">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === "replace"}
                  onChange={() => setImportMode("replace")}
                  className="mt-1 accent-red-600"
                />
                <div>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-red-700">
                    <AlertTriangle size={14} />
                    Opção 2 — Substituir Base Completa
                  </span>
                  <span className="text-xs text-red-700/80">
                    Exclui TODOS os produtos atuais do banco de dados e insere
                    apenas os produtos desta planilha.
                  </span>
                </div>
              </label>

              {importMode === "replace" && (
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
                  <input
                    type="checkbox"
                    checked={confirmReplaceChecked}
                    onChange={(e) => setConfirmReplaceChecked(e.target.checked)}
                    className="h-4 w-4 accent-red-600"
                  />
                  Confirmo que desejo excluir todos os produtos atuais e
                  substituir pela planilha importada.
                </label>
              )}
            </div>

            <button
              type="button"
              disabled={
                importing ||
                validRows.length === 0 ||
                (importMode === "replace" && !confirmReplaceChecked)
              }
              onClick={handleConfirmImport}
              className="inline-flex items-center gap-2 rounded-full bg-[#6A2FA0] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F4EEFB] hover:bg-[#2B1445] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={15} className={importing ? "animate-spin" : ""} />
              {importing
                ? "Importando..."
                : `Confirmar importação (${validRows.length} peças)`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
