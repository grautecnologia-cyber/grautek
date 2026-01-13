import requests
import os
import json
import time
import re

SERPAPI_KEY = os.environ.get("SERPAPI_KEY")

def slugify(text):
    text = text.lower()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[\s_-]+', '_', text)
    return text[:50]

def baixar_imagem_produto(produto_nome, categoria, index):
    pasta_base = "product_images"
    pasta_categoria = os.path.join(pasta_base, categoria)
    
    if not os.path.exists(pasta_categoria):
        os.makedirs(pasta_categoria)
    
    nome_arquivo = f"{slugify(produto_nome)}_{index}.jpg"
    caminho_arquivo = os.path.join(pasta_categoria, nome_arquivo)
    
    if os.path.exists(caminho_arquivo):
        print(f"[SKIP] Já existe: {produto_nome}")
        return caminho_arquivo
    
    try:
        params = {
            "q": f"{produto_nome} produto fundo branco",
            "tbm": "isch",
            "api_key": SERPAPI_KEY
        }
        
        response = requests.get("https://serpapi.com/search", params=params, timeout=30)
        data = response.json()
        
        if "images_results" in data and len(data["images_results"]) > 0:
            imagem_url = data["images_results"][0]["original"]
            
            img_response = requests.get(imagem_url, timeout=15)
            
            if img_response.status_code == 200:
                with open(caminho_arquivo, "wb") as f:
                    f.write(img_response.content)
                
                print(f"[OK] Imagem do produto '{produto_nome}' salva em: {caminho_arquivo}")
                return caminho_arquivo
            else:
                print(f"[ERRO] Falha ao baixar imagem de: {produto_nome}")
                return None
        else:
            print(f"[ERRO] Nenhuma imagem encontrada para: {produto_nome}")
            return None
            
    except Exception as e:
        print(f"[ERRO] Exceção ao processar '{produto_nome}': {str(e)}")
        return None

def main():
    with open("attached_assets/products_import.json", "r", encoding="utf-8") as f:
        produtos = json.load(f)
    
    print(f"Total de produtos: {len(produtos)}")
    print("=" * 50)
    
    resultados = {}
    sucesso = 0
    falha = 0
    
    for i, produto in enumerate(produtos):
        nome = produto.get("name", "")
        categoria = produto.get("category", "outros")
        
        print(f"\n[{i+1}/{len(produtos)}] Processando: {nome}")
        
        caminho = baixar_imagem_produto(nome, categoria, i)
        
        if caminho:
            resultados[nome] = caminho
            sucesso += 1
        else:
            falha += 1
        
        time.sleep(1.5)
    
    with open("image_mapping.json", "w", encoding="utf-8") as f:
        json.dump(resultados, f, ensure_ascii=False, indent=2)
    
    print("\n" + "=" * 50)
    print(f"CONCLUÍDO!")
    print(f"Sucesso: {sucesso}")
    print(f"Falha: {falha}")
    print(f"Mapeamento salvo em: image_mapping.json")

if __name__ == "__main__":
    main()
