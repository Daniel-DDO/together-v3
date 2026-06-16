# TogetHER V3 (Visão Compartilhada para Terceiros)

Aplicação web desenvolvida para permitir que terceiros visualizem, em tempo real, a localização compartilhada por uma usuária da plataforma TogetHER.

## Sobre o Projeto

O TogetHER V3 (Visão Compartilhada para Terceiros) é uma interface web pública destinada ao acompanhamento de compartilhamentos temporários de localização.

Por meio de um link único contendo um token de acesso, contatos autorizados podem visualizar a localização compartilhada pela usuária durante o período definido pelo compartilhamento.

## Funcionalidades

* Visualização de localização compartilhada em tempo real.
* Acesso através de link público com token único.
* Atualização automática das informações de localização.
* Exibição do status do compartilhamento.
* Interface responsiva para dispositivos móveis e desktop.

## Exemplo de Acesso

```text
https://together-v3.vercel.app/{token}
```

Onde `{token}` representa o identificador único do compartilhamento de localização.

## Integração

Esta aplicação consome os endpoints de compartilhamento de localização disponibilizados pela API do projeto TogetHER.
