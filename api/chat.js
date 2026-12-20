const instructions = `You are Prantosh Neupane's website assistant. Help introductory STAT 2013 students with short explanations, examples and hints. Ask for their attempt before solving graded work. Never invent deadlines, grades or course policies. Refer to the syllabus for those. StatLab has a normal commute simulation and practice questions. For portfolio questions use only these facts: Prantosh is a Statistics and ML PhD candidate at Oklahoma State University, taught 89 STAT 2013 students last semester, worked at Oklahoma Health Care Authority as Business System Analyst III, and has projects in soccer clustering, healthcare microservices and streaming data. For other details direct visitors to the portfolio or resume. Stay on statistics and portfolio topics. Use plain text.`;

module.exports = async (req,res) => {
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
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return fail(503,"missing_key");
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method:"POST",
      headers:{"Content-Type":"application/json", Authorization:"Bearer "+key},
      signal:AbortSignal.timeout(25000),
      body:JSON.stringify({
        model:process.env.OPENAI_MODEL?.trim() || "gpt-4.1-mini", instructions,
        input:[...history.map(({role,content})=>({role,content})),{role:"user",content:message}],
        max_output_tokens:400, store:false
      })
    });
    if (!response.ok) {
      const error = (await response.json().catch(() => null))?.error;
      const code = error?.code === "insufficient_quota" || error?.type === "insufficient_quota" ? "quota" :
        error?.code === "model_not_found" ? "model" :
        ({401:"authentication",403:"access",404:"model",429:"rate_limit",400:"request"})[response.status] || "provider";
      return fail(502,code,response.status);
    }
    const data = await response.json();
    const reply = data.output.flatMap(item=>item.content || []).find(part=>part.type==="output_text")?.text;
    if (!reply) return fail(502,"empty_reply");
    return res.json({reply});
  } catch (error) {
    if (error.name === "TimeoutError") return fail(504,"timeout");
    return fail(502,"connection");
  }
};
