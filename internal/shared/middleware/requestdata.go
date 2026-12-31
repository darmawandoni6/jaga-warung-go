package middleware

import (
	"bytes"
	"encoding/json"
	"io"
	"mime"
	"net/http"
	"net/url"
	"strings"
)

const maxLogBodyBytes = 16 << 10

type requestBody struct {
	io.Reader
	io.Closer
}

// captureRequestBody reads at most maxLogBodyBytes+1 bytes for logging, then
// restores the full stream so the handler still receives the original body.
func captureRequestBody(r *http.Request) (any, bool) {
	if r.Body == nil || r.Body == http.NoBody {
		return "", false
	}

	original := r.Body
	read, err := io.ReadAll(io.LimitReader(original, maxLogBodyBytes+1))
	r.Body = &requestBody{
		Reader: io.MultiReader(bytes.NewReader(read), original),
		Closer: original,
	}
	if err != nil || len(read) == 0 {
		return "", false
	}

	truncated := len(read) > maxLogBodyBytes
	raw := read
	if truncated {
		raw = raw[:maxLogBodyBytes]
	}
	return parseBody(r.Header.Get("Content-Type"), raw), truncated
}

func parseBody(contentType string, raw []byte) any {
	mediaType, _, err := mime.ParseMediaType(contentType)
	if err != nil {
		mediaType = strings.ToLower(strings.TrimSpace(strings.Split(contentType, ";")[0]))
	}

	switch {
	case mediaType == "application/json", strings.HasSuffix(mediaType, "+json"):
		decoder := json.NewDecoder(bytes.NewReader(raw))
		decoder.UseNumber()
		var body any
		if err := decoder.Decode(&body); err == nil {
			return body
		}
		return string(raw)
	case mediaType == "application/x-www-form-urlencoded":
		values, err := url.ParseQuery(string(raw))
		if err != nil {
			return string(raw)
		}
		out := make(map[string]any, len(values))
		for key, vals := range values {
			out[key] = vals
		}
		return out
	default:
		return string(raw)
	}
}

func queryMap(r *http.Request) map[string]any {
	values := r.URL.Query()
	out := make(map[string]any, len(values))
	for key, vals := range values {
		out[key] = vals
	}
	return out
}
