// Serve a pinned copy of the Linkarooie exercise and check its actual route.
package main

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"runtime"
	"time"
)

var version string

func main() {
	page, err := os.ReadFile("/desk/index.html")
	if err != nil {
		panic(err)
	}
	pageSHA := fmt.Sprintf("sha256:%x", sha256.Sum256(page))
	mux := http.NewServeMux()
	mux.Handle("GET /", http.FileServer(http.Dir("/desk")))
	mux.HandleFunc("GET /release", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		if os.Getenv("CHECK_FAILURE") == "yes" || os.Getenv("TARGET_ARCH") != runtime.GOARCH {
			w.WriteHeader(http.StatusServiceUnavailable)
		}
		json.NewEncoder(w).Encode(map[string]string{"version": version, "arch": runtime.GOARCH, "page": pageSHA})
	})
	server := &http.Server{Addr: ":8080", Handler: mux, ReadHeaderTimeout: 3 * time.Second}
	panic(server.ListenAndServe())
}
