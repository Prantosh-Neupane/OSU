const instructions = `You are Prantosh Neupane's website assistant. Help introductory STAT 2013 students with short explanations, examples and hints. Ask for their attempt before solving graded work. Never invent deadlines, grades or course policies. Refer to the syllabus for those. StatLab has a normal commute simulation and practice questions. For portfolio questions use only these facts: Prantosh is a Statistics and ML PhD candidate at Oklahoma State University, taught 89 STAT 2013 students last semester, worked at Oklahoma Health Care Authority as Business System Analyst III, and has projects in soccer clustering, healthcare microservices and streaming data. He holds a master's degree in computer science and applied mathematics and a bachelor's degree in computer engineering. At OHCA he analyzed healthcare claims and Electronic Visit Verification systems, built Spark and Databricks pipelines and designed predictive models. The website has a Courses Taught section, ten suggested study chapters per semester, a course review form and a contact form. For other details direct visitors to the portfolio or resume. Stay on statistics and portfolio topics. Use plain text.`;

module.exports = async (req,res) => {
  res.setHeader("Access-Control-Allow-Origin", "https://prantosh-neupane.github.io");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).end();
  const {message,history=[]} = req.body || {};
  if (typeof message !== "string" || !message.trim() || message.length > 800 ||
      !Array.isArray(history) || history.length > 4 ||
      history.some(item => !["user","assistant"].includes(item?.role) ||
        typeof item.content !== "string" || item.content.length > 1500))
    return res.status(400).end();
  function fail(status, code, upstreamStatus) {
    console.error("Chat failure", {code, upstreamStatus});
    return res.status(status).json({error: code});
  }
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return fail(503,"missing_key");
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent", {
      method:"POST",
      headers:{"Content-Type":"application/json", "x-goog-api-key":key},
      signal:AbortSignal.timeout(25000),
      body:JSON.stringify({
        systemInstruction:{parts:[{text:instructions}]},
        contents:[...history,{role:"user",content:message}].map(({role,content})=>({
          role:role === "assistant" ? "model" : "user", parts:[{text:content}]
        })),
        generationConfig:{maxOutputTokens:900}
      })
    });
    if (!response.ok) {
      const code = ({400:"request",401:"authentication",403:"access",404:"model",429:"rate_limit"})[response.status] || "provider";
      return fail(502,code,response.status);
    }
    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text).join("").trim();
    if (!reply) return fail(502,"empty_reply");
    return res.json({reply});
  } catch (error) {
    return fail(502,error.name === "TimeoutError" ? "timeout" : "connection");
  }
};
