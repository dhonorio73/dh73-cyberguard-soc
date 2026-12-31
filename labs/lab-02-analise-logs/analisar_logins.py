"""Exercicio local: identifica um padrao para triagem em dados ficticios."""
import csv
from collections import defaultdict, deque
from datetime import datetime, timedelta
from pathlib import Path

LIMIAR = 5
JANELA = timedelta(minutes=10)
BASE = Path(__file__).resolve().parent


def analisar(caminho):
    with Path(caminho).open(encoding='utf-8-sig', newline='') as arquivo:
        eventos = list(csv.DictReader(arquivo))
    for evento in eventos:
        evento['hora'] = datetime.fromisoformat(evento['timestamp'])
        if evento['hora'].utcoffset() is None:
            raise ValueError('Cada horario precisa indicar seu fuso.')
        if evento['resultado'] not in {'falha', 'sucesso'}:
            raise ValueError('Resultado deve ser falha ou sucesso.')
    eventos.sort(key=lambda e: e['hora'])
    falhas = defaultdict(deque)
    alertas = []
    for evento in eventos:
        chave = (evento['usuario'], evento['ip'])
        fila = falhas[chave]
        while fila and evento['hora'] - fila[0] > JANELA:
            fila.popleft()
        if evento['resultado'] == 'falha':
            fila.append(evento['hora'])
        else:
            if len(fila) >= LIMIAR:
                alertas.append({
                    'usuario': evento['usuario'], 'ip': evento['ip'],
                    'falhas': len(fila), 'inicio': fila[0].isoformat(),
                    'sucesso': evento['hora'].isoformat(),
                })
            fila.clear()
    return len(eventos), alertas


def main():
    total, alertas = analisar(BASE / 'dados' / 'logins.csv')
    linhas = [
        '# Resultado automatico — simulacao local', '',
        f'Registros analisados: {total}', f'Alertas para triagem: {len(alertas)}', '',
        'Regra: pelo menos 5 falhas e depois sucesso, para o mesmo usuario e IP,',
        'nos 10 minutos anteriores ao sucesso (limite de 10 minutos incluido).', '',
    ]
    for alerta in alertas:
        linhas.append(
            f"- Usuario: {alerta['usuario']} | IP: {alerta['ip']} | "
            f"Falhas: {alerta['falhas']} | Inicio: {alerta['inicio']} | "
            f"Sucesso: {alerta['sucesso']}"
        )
    linhas.extend(['', 'Este padrao pede investigacao; nao confirma invasao.',
                   'Nao houve bloqueio, acesso a contas nem consulta a redes externas.'])
    texto = '\n'.join(linhas) + '\n'
    saida = BASE / 'resultados'
    saida.mkdir(exist_ok=True)
    (saida / 'resultado_automatico.md').write_text(texto, encoding='utf-8')
    print(texto)
    print('Arquivo gerado: resultados/resultado_automatico.md')


if __name__ == '__main__':
    main()
