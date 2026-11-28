#!/usr/bin/env bash
# Recorrido principal de ImpulsoLocal contra un servidor local (npm ci && npm start). Requiere curl y jq.
B=${B:-http://localhost:3000}
J='Content-Type: application/json'
p(){ printf '$ %s\n' "$1"; }
p "curl -s $B/health"; curl -s $B/health; printf '\n\n'
p "curl -s $B/api/recomendaciones -H 'X-User-Id: vol-1'   # IMP-04"
curl -s $B/api/recomendaciones -H 'X-User-Id: vol-1' | jq -c '.[] | {titulo, razones}'; echo
p "curl -s -X POST $B/api/retos/r-1/postulaciones -H 'X-User-Id: vol-1'   # IMP-05"
R=$(curl -s -X POST $B/api/retos/r-1/postulaciones -H 'X-User-Id: vol-1'); echo "$R" | jq -c '{id, retoId, estado}'; PID=$(echo "$R" | jq -r .id); echo
p "curl -s -X POST $B/api/postulaciones/$PID/decision -H 'X-User-Id: org-1' -d '{\"decision\":\"ACEPTAR\"}'   # IMP-06"
curl -s -X POST $B/api/postulaciones/$PID/decision -H 'X-User-Id: org-1' -H "$J" -d '{"decision":"ACEPTAR"}' | jq -c '{id, estado}'; echo
p "curl -s -X POST $B/api/retos/r-1/evidencias -H 'X-User-Id: vol-1' -d '{\"descripcion\":\"Mural terminado\"}'   # IMP-08"
R=$(curl -s -X POST $B/api/retos/r-1/evidencias -H 'X-User-Id: vol-1' -H "$J" -d '{"descripcion":"Mural terminado"}'); echo "$R" | jq -c '{id, estado}'; EID=$(echo "$R" | jq -r .id); echo
p "curl -s -X POST $B/api/evidencias/$EID/validar -H 'X-User-Id: vol-1' -d '{\"aprobar\":true}'   # error esperado"
curl -s -o /dev/null -w 'HTTP %{http_code}\n' -X POST $B/api/evidencias/$EID/validar -H 'X-User-Id: vol-1' -H "$J" -d '{"aprobar":true}'; echo
p "curl -s -X POST $B/api/evidencias/$EID/validar -H 'X-User-Id: org-1' -d '{\"aprobar\":true}'   # IMP-08 cierre"
curl -s -X POST $B/api/evidencias/$EID/validar -H 'X-User-Id: org-1' -H "$J" -d '{"aprobar":true}' | jq -c '{evidencia: .evidencia.estado, reto: .reto.estado, historial: [.reto.historial[].estado]}'
