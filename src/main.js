const DEFAULT_ENDPOINT = "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";

const LANGUAGE_NAMES = {
  auto: "auto", zh_cn: "Chinese", zh_tw: "Traditional Chinese", en: "English",
  ja: "Japanese", ko: "Korean", fr: "French", es: "Spanish", ru: "Russian",
  de: "German", it: "Italian", tr: "Turkish", pt_pt: "Portuguese",
  pt_br: "Brazilian Portuguese", vi: "Vietnamese", id: "Indonesian", th: "Thai",
  ms: "Malay", ar: "Arabic", hi: "Hindi", mn_cy: "Mongolian", mn_mo: "Mongolian",
  km: "Khmer", nb_no: "Norwegian", nn_no: "Norwegian", fa: "Persian",
  nl: "Dutch", pl: "Polish", uk: "Ukrainian", cs: "Czech", sv: "Swedish",
  da: "Danish", fi: "Finnish", he: "Hebrew"
};

const SCENES = {
  general: "Translate accurately and naturally. Preserve meaning, formatting, names, numbers, punctuation, and paragraph structure. Output only the translation.",
  concise: "Translate for everyday reading. Use concise, fluent, idiomatic wording and avoid unnatural literal translation. Output only the translation.",
  it: "The text is from software engineering or IT. Preserve code, commands, API names, identifiers, paths, placeholders, Markdown, and established technical terminology. Use professional technical documentation style. Output only the translation.",
  academic: "The text is academic or scientific. Use rigorous, objective, precise terminology; preserve citations, formulas, symbols, and logical relationships; avoid colloquial wording. Output only the translation.",
  business: "The text is business communication. Use professional, courteous, clear, natural wording suitable for emails, reports, contracts, or presentations. Preserve amounts, dates, names, and defined terms. Output only the translation.",
  subtitle: "The text is dialogue or subtitles. Use natural spoken language, keep it concise, preserve line breaks when possible, and do not add explanations. Output only the translation.",
  literature: "The text is literary. Preserve tone, imagery, rhythm, characterization, emotional nuance, and narrative voice while producing natural target-language prose. Output only the translation.",
  localization: "The text is software UI or product localization content. Keep placeholders, variables, accelerator keys, markup, escape sequences, and line breaks unchanged. Prefer short, consistent UI terminology. Output only the translation."
};

function normalizeEndpoint(value) {
  let endpoint = (value || DEFAULT_ENDPOINT).trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(endpoint)) endpoint = `https://${endpoint}`;
  if (!/\/chat\/completions$/i.test(endpoint)) {
    if (!/\/compatible-mode\/v1$/i.test(endpoint)) endpoint += "/compatible-mode/v1";
    endpoint += "/chat/completions";
  }
  return endpoint;
}

function parseTerms(value) {
  if (!value || !value.trim()) return undefined;
  let terms;
  try {
    terms = JSON.parse(value);
  } catch (_) {
    throw "术语表不是有效的 JSON";
  }
  if (!Array.isArray(terms) || terms.some((item) => !item || typeof item.source !== "string" || typeof item.target !== "string")) {
    throw '术语表格式应为 [{"source":"原文","target":"译文"}]';
  }
  return terms;
}

async function translate(text, from, to, options) {
  const { config, utils } = options;
  const { tauriFetch: fetch } = utils;
  const apiKey = (config.apiKey || "").trim();
  if (!apiKey) throw "请先在插件设置中填写阿里云百炼 API Key";

  const scene = config.scene || "general";
  const domainPrompt = scene === "custom"
    ? (config.customPrompt || "").trim()
    : (SCENES[scene] || SCENES.general);
  if (scene === "custom" && !domainPrompt) throw "选择自定义场景后，请填写自定义场景提示词";

  const translationOptions = {
    source_lang: LANGUAGE_NAMES[from] || from || "auto",
    target_lang: LANGUAGE_NAMES[to] || to
  };
  if (domainPrompt) translationOptions.domains = domainPrompt;
  const terms = parseTerms(config.terms);
  if (terms) translationOptions.terms = terms;

  const response = await fetch(normalizeEndpoint(config.apiUrl), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: {
      type: "Json",
      payload: {
        model: config.model || "qwen-mt-flash",
        messages: [{ role: "user", content: text }],
        translation_options: translationOptions,
        stream: false
      }
    }
  });

  if (!response.ok) {
    const detail = typeof response.data === "string" ? response.data : JSON.stringify(response.data);
    throw `百炼请求失败 (${response.status})\n${detail}`;
  }
  const result = response.data;
  const content = result?.choices?.[0]?.message?.content;
  if (!content) throw `百炼返回格式异常\n${JSON.stringify(result)}`;
  return content.trim();
}
