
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
  const pathname = url.pathname.replace('/chaoxing/picture/', '/');
  const targetUrl = new URL('https://p.ananas.chaoxing.com' + pathname);

  url.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });
  const proxyHeaders = new Headers(context.request.headers);
  proxyHeaders.set('Host', 'p.ananas.chaoxing.com');
  const UA = context.request.headers.get('User-Agent');
  if (UA) proxyHeaders.set('User-Agent', UA);
  try {
    let response = await fetch(targetUrl.toString(), {
      method: context.request.method,
      headers: proxyHeaders,
      body: context.request.body,
      redirect: 'manual'
    });

    if (response.status === 302) {
      const location = response.headers.get('Location');
      if (location) {
        response = await fetch(new URL(location, targetUrl).toString(), {
          headers: {
            'Referer': 'https://mooc2-ans.chaoxing.com'
          }
        });
      }
    }

    // 克隆响应并添加 CORS 头
    const newResponse = new Response(response.body, response);
    return newResponse;
  } catch (error) {
    return new Response('Error: ' + error.message, { status: 500 });
  }
}

