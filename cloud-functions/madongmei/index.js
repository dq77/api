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
  const targetUrl = new URL('https:/www.baidu.com');

  url.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });
  const requestHeaders = new Headers(context.request.headers);
  requestHeaders.set('Host', 'www.baidu.com');
  const UA = context.request.headers.get('User-Agent');
  if (UA) proxyHeaders.set('User-Agent', UA);
  try {
    let response = await fetch(targetUrl.toString(), {
      method: context.request.method,
      headers: requestHeaders,
      body: context.request.body
    });

    const newResponse = new Response(response.body, response);
    return newResponse;
  } catch (error) {
    return new Response('Error: ' + error.message, { status: 500 });
  }
}

