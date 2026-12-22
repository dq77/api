
export async function onRequest(context) {
  const headers = {
    'Access-Control-Allow-Origin': context.request.headers.get('Origin') || '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true'
  }
  if (context.request.method === 'OPTIONS') {
    return new Response(null, { headers });
  }
  const url = new URL(context.request.url);
  const pathname = url.pathname.replace('/chaoxing/login', '');
  const targetUrl = new URL('https://passport2.chaoxing.com/fanyalogin' + pathname);
  url.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });

  try {
    const data = await context.request.json();
    // 把 JSON 转成超星需要的表单格式
    let response = await fetch(targetUrl.toString(), {
      method: 'POST',
      body: new URLSearchParams({
        'uname': data.uname,
        'password': data.password,
        't': 'true'
      })
    });

    const newHeaders = new Headers(response.headers);
    // 获取所有 Set-Cookie 头（数组，每条 cookie 一个元素）
    const setCookies = typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : (response.headers.getAll ? response.headers.getAll('Set-Cookie') : []);
    if (setCookies.length) {
      newHeaders.delete('Set-Cookie');
      // 去掉 Domain，让浏览器把 cookie 归属到代理域名下
      setCookies.forEach(cookie => {
        newHeaders.append('Set-Cookie', cookie.replace(/;\s*Domain=[^;]*/i, ''));
      });
    }
    
    console.log(newHeaders.getSetCookie ? newHeaders.getSetCookie() : newHeaders.getAll('Set-Cookie'));
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders
    });
  } catch (error) {
    return new Response('Error: ' + error.message, { status: 500 });
  }
}

