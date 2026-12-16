export class RequestBodyTooLargeError extends Error {}

export function boundedRequestBody(request: Request, maximumBytes: number) {
  if (Number(request.headers.get('content-length')) > maximumBytes) {
    throw new RequestBodyTooLargeError();
  }

  let bytes = 0;
  const body = request.body?.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytes += chunk.byteLength;
        if (bytes > maximumBytes) {
          controller.error(new RequestBodyTooLargeError());
          return;
        }
        controller.enqueue(chunk);
      },
    }),
  );

  return new Response(body, {
    headers: { 'Content-Type': request.headers.get('content-type') ?? '' },
  });
}
