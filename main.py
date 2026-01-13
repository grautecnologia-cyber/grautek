import requests
import os

SERPAPI_KEY = os.environ.get("SERPAPI_KEY")

produtos = [
    "PlayStation 4 Fat",
    "Xbox One Fat",
    "iPhone 11 Preto",
    "Samsung Galaxy S21"
]

def baixar_imagem_produto(produto):
    pasta = "product_images"
    if not os.path.exists(pasta):
        os.makedirs(pasta)
    
    params = {
        "q": produto,
        "tbm": "isch",
        "api_key": SERPAPI_KEY
    }
    
    response = requests.get("https://serpapi.com/search", params=params)
    data = response.json()
    
    if "images_results" in data and len(data["images_results"]) > 0:
        imagem_url = data["images_results"][0]["original"]
        
        nome_arquivo = produto.replace(" ", "_").replace("/", "_") + ".jpg"
        caminho_arquivo = os.path.join(pasta, nome_arquivo)
        
        img_response = requests.get(imagem_url, timeout=10)
        
        with open(caminho_arquivo, "wb") as f:
            f.write(img_response.content)
        
        print(f"Imagem do produto '{produto}' salva em: {caminho_arquivo}")
    else:
        print(f"Nenhuma imagem encontrada para: {produto}")

if __name__ == "__main__":
    for produto in produtos:
        baixar_imagem_produto(produto)
