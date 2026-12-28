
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
  const targetUrl = new URL('https://mooc1.chaoxing.com/ueditorupload/read');

  url.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });
  const requestHeaders = new Headers(context.request.headers);
  requestHeaders.set('Referer', 'https://mooc2-ans.chaoxing.com');
  try {
    let response = await fetch(targetUrl.toString(), {
      method: context.request.method,
      headers: requestHeaders,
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

