#!/bin/bash

echo "🔄 COMPLETE PROJECT RESET"
echo "========================="

echo ""
echo "1. Stopping all services..."
docker stop mongo 2>/dev/null
docker rm mongo 2>/dev/null
killall node 2>/dev/null

echo ""
echo "2. Starting MongoDB..."
docker run -d -p 27017:27017 --name mongo mongo:latest
sleep 3

echo ""
echo "3. Resetting Backend..."
cd backend
rm -f .env
cat > .env << 'EOF'
PORT=5000
MONGODB_URI=mongodb://localhost:27017/famville
JWT_SECRET=dev-secret-key-12345
EOF

rm -rf node_modules package-lock.json
npm install

echo ""
echo "4. Starting Backend..."
npm start &
BACKEND_PID=$!
sleep 5

echo ""
echo "5. Testing Backend..."
if curl -s http://localhost:5000/api/health | grep -q "OK"; then
    echo "✅ Backend is working!"
else
    echo "❌ Backend failed. Check above errors."
    exit 1
fi

echo ""
echo "6. Resetting Frontend..."
cd ../frontend
rm -f tailwind.config.js postcss.config.js
npm uninstall tailwindcss postcss autoprefixer @tailwindcss/postcss 2>/dev/null

cat > public/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Famville PG Management</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    </style>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
EOF

echo ""
echo "7. Starting Frontend..."
npm start &
FRONTEND_PID=$!
sleep 5

echo ""
echo "🎉 RESET COMPLETE!"
echo "=================="
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:5000"
echo "Backend Health: http://localhost:5000/api/health"
echo ""
echo "Create test users via browser console with the provided script."

# Keep script running
wait $BACKEND_PID $FRONTEND_PID