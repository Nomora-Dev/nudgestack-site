import {readFile,writeFile,readdir} from 'node:fs/promises';
export async function restyleDocuments(){
 const header=await readFile('src/partials/header.html','utf8');
 const footer=await readFile('src/partials/footer.html','utf8');
 const files=['pricing.html','privacy.html','terms.html','dpa.html','data-deletion.html',...(await readdir('docs/agents')).filter(x=>x.endsWith('.html')).map(x=>'docs/agents/'+x)];
 for(const file of files){let html=await readFile(file,'utf8');const canonical='https://nudgestack.co.in/'+file.replace(/index\.html$/,'');html=html.replace(/<body\b[^>]*>/,`<body class="marketing-site document-site${['privacy.html','terms.html','dpa.html','data-deletion.html'].includes(file)?' legal-document':''}">`).replace(/(?:<a class="skip"[\s\S]*?<\/a>)?\s*<header>[\s\S]*?<\/header>\s*(?:<nav>[\s\S]*?<\/nav>)?/,header).replace('<main class="wrap">','<main class="wrap" id="main">').replace(/<footer>[\s\S]*?<\/footer>/,footer);if(!html.includes('rel="canonical"'))html=html.replace('</head>',`<link rel="canonical" href="${canonical}">\n</head>`);await writeFile(file,html);}
}
if(process.argv[1]?.endsWith('/restyle-documents.mjs'))await restyleDocuments();
