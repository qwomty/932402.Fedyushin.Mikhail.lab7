# Примеры запросов к API (PowerShell)

Перед выполнением команд запустите сервер:

```powershell
npm start
```

### 1. Создать черновик без заголовка (`201 Created`)

```powershell
curl.exe --% -X POST http://localhost:3000/api/articles -H "Content-Type: application/json" -d "{\"content\":\"Draft text\"}"
```

### 2. Попытаться опубликовать черновик без заголовка (`400 Bad Request`)

```powershell
curl.exe --% -i -X PUT http://localhost:3000/api/articles/1 -H "Content-Type: application/json" -d "{\"is_published\":true}"
```

### 3. Добавить заголовок и опубликовать (`200 OK`, проставится `published_at`)

```powershell
curl.exe --% -X PUT http://localhost:3000/api/articles/1 -H "Content-Type: application/json" -d "{\"title\":\"First article\",\"is_published\":true}"
```

### 4. Создать ещё один черновик и ещё одну опубликованную статью

```powershell
curl.exe --% -X POST http://localhost:3000/api/articles -H "Content-Type: application/json" -d "{\"title\":\"Draft\",\"content\":\"Not ready\"}"
curl.exe --% -X POST http://localhost:3000/api/articles -H "Content-Type: application/json" -d "{\"title\":\"Second article\",\"content\":\"Published later\",\"is_published\":true}"
```

### 5. Получить все статьи и только опубликованные (`GET`)

```powershell
curl.exe "http://localhost:3000/api/articles"
curl.exe "http://localhost:3000/api/articles?published=true"
```

### 6. Получить одну статью по `id`

```powershell
curl.exe "http://localhost:3000/api/articles/1"
```

### 7. Удалить статью и проверить повторное удаление (`200 OK`, затем `404 Not Found`)

```powershell
curl.exe -i -X DELETE http://localhost:3000/api/articles/2
curl.exe -i -X DELETE http://localhost:3000/api/articles/2
```

### 8. Проверка обработки битого JSON (`400 Bad Request` в формате JSON)

```powershell
curl.exe --% -i -X POST http://localhost:3000/api/articles -H "Content-Type: application/json" -d "{broken json"
```