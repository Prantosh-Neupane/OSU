module.exports = async (req,res) => {
  res.setHeader("Access-Control-Allow-Origin", "https://prantosh-neupane.github.io");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  res.setHeader("Cache-Control","no-store");
  const posting = req.method === "POST";
  if (!posting && req.method !== "GET") return res.status(405).end();
  const base = process.env.SUPABASE_URL?.trim().replace(/\/$/,"");
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!base || !key) return res.status(503).end();

  let path = "course_reviews?select=name,term,rating,body&approved=eq.true&order=created_at.desc&limit=100";
  let row;
  if (posting) {
    if (!req.headers["content-type"]?.startsWith("application/json")) return res.status(415).end();
    const {kind,name="",body,subject="",term,rating=""} = req.body || {};
    const valid = (v,n) => typeof v === "string" && v.length <= n;
    if (!valid(body,1000) || !body.trim() || !valid(name,kind==="review"?60:80)) return res.status(400).end();
    row = {name:name.trim() || null,body:body.trim()};
    if (kind === "review" && ["Fall 2026","Spring 2027"].includes(term) &&
        ["","1 / 5","2 / 5","3 / 5","4 / 5","5 / 5"].includes(rating)) {
      path = "course_reviews";
      Object.assign(row,{term,rating:rating || null});
    } else if (kind === "message" && valid(subject,100)) {
      path = "private_messages";
      row.subject = subject.trim() || null;
    } else return res.status(400).end();
  }
  try {
    const result = await fetch(base+"/rest/v1/"+path,{
      method:req.method, headers:{apikey:key,"Content-Type":"application/json"},
      body:JSON.stringify(row),signal:AbortSignal.timeout(8000)
    });
    if (!result.ok) {
      console.error("Feedback database status",result.status);
      return res.status(502).end();
    }
    if (posting) return res.status(201).json({saved:true});
    return res.json(await result.json());
  } catch {
    return res.status(502).end();
  }
};
