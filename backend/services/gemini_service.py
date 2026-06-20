import io
import os
from PIL import Image
from backend.config import Config

class GeminiService:
    @staticmethod
    def generate(
        prompt: str, 
        system_instruction: str = None, 
        json_mode: bool = False,
        image_data: bytes = None,
        mime_type: str = "image/jpeg"
    ) -> str:
        """
        Sends a request to Gemini API. Works with both new 'google-genai' 
        and older 'google-generativeai' libraries.
        """
        api_key = Config.GEMINI_API_KEY
        
        # 1. Attempt using the modern google-genai SDK
        try:
            from google import genai
            from google.genai import types
            
            # Initialize client
            if api_key:
                client = genai.Client(api_key=api_key)
            else:
                client = genai.Client()
                
            config = types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json" if json_mode else "text/plain",
                temperature=0.2
            )
            
            contents = []
            if image_data:
                contents.append(types.Part.from_bytes(data=image_data, mime_type=mime_type))
            contents.append(prompt)
            
            # Using gemini-2.5-flash as default, fallback to gemini-2.0-flash if errors
            model_name = 'gemini-2.5-flash'
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=config
                )
                return response.text
            except Exception as e:
                # If 2.5 is not yet enabled/mapped, try 2.0-flash
                print(f"New SDK 2.5 failed, attempting 2.0-flash: {e}")
                response = client.models.generate_content(
                    model='gemini-2.0-flash',
                    contents=contents,
                    config=config
                )
                return response.text
                
        except ImportError:
            # 2. Fallback to older google-generativeai SDK
            try:
                import google.generativeai as genai
                
                if api_key:
                    genai.configure(api_key=api_key)
                
                generation_config = {
                    "temperature": 0.2
                }
                if json_mode:
                    generation_config["response_mime_type"] = "application/json"
                
                model_name = 'gemini-2.5-flash'
                # If using old SDK, 2.5-flash might not be registered in package metadata, 
                # so we can try it, and fall back to 1.5-flash if needed.
                try:
                    model = genai.GenerativeModel(
                        model_name=model_name,
                        generation_config=generation_config,
                        system_instruction=system_instruction
                    )
                except Exception:
                    model = genai.GenerativeModel(
                        model_name='gemini-1.5-flash',
                        generation_config=generation_config,
                        system_instruction=system_instruction
                    )
                
                contents = []
                if image_data:
                    img = Image.open(io.BytesIO(image_data))
                    contents.append(img)
                contents.append(prompt)
                
                response = model.generate_content(contents)
                return response.text
                
            except ImportError:
                # 3. Direct HTTP request fallback in case no libraries are installed (highly resilient!)
                import httpx
                print("No google SDKs available. Falling back to HTTP request.")
                
                # Default to gemini-2.5-flash via API
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
                
                # Prepare payload
                parts = []
                if image_data:
                    import base64
                    b64_data = base64.b64encode(image_data).decode("utf-8")
                    parts.append({
                        "inlineData": {
                            "mimeType": mime_type,
                            "data": b64_data
                        }
                    })
                parts.append({"text": prompt})
                
                payload = {
                    "contents": [{
                        "parts": parts
                    }]
                }
                
                if system_instruction:
                    payload["systemInstruction"] = {
                        "parts": [{"text": system_instruction}]
                    }
                    
                if json_mode:
                    payload["generationConfig"] = {
                        "responseMimeType": "application/json",
                        "temperature": 0.2
                    }
                else:
                    payload["generationConfig"] = {
                        "temperature": 0.2
                    }
                
                res = httpx.post(url, json=payload, timeout=30.0)
                res.raise_for_status()
                res_json = res.json()
                
                return res_json["candidates"][0]["content"]["parts"][0]["text"]
