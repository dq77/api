
export async function onRequest(context) {
  const headers = {
    'Access-Control-Allow-Origin': context.request.headers.get('Origin') || '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Credentials': 'true'
  }
  if (context.request.method === 'OPTIONS') {
    return new Response(null, { headers });
  }
  
  // 根据URL匹配路由
  const url = new URL(context.request.url);
  const pathname = url.pathname.replace('/chaoxing/', '/');
  const targetUrl = new URL('https://mooc2-ans.chaoxing.com' + pathname);

  url.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });
  try {
    const requestHeaders = new Headers(context.request.headers);
    requestHeaders.set('Host', 'mooc2-ans.chaoxing.com');
    console.log('------------');
    console.log(requestHeaders);
    let response = await fetch(targetUrl.toString(), {
      method: context.request.method,
      headers: requestHeaders,
      body: context.request.body
    });


    // 克隆响应并添加 CORS 头
    const newResponse = new Response(response.body, response);
    return newResponse;
  } catch (error) {
    return new Response('Error: ' + error.message, { status: 500 });
  }
}

