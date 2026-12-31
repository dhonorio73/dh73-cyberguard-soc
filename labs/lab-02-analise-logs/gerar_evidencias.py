"""Reproduz dois cenarios em pastas temporarias, sem alterar os dados do aluno."""
import csv
import html
import io
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

BASE = Path(__file__).resolve().parent
OUT = BASE / 'evidencias'
OUT.mkdir(exist_ok=True)
STYLE = '''
*{box-sizing:border-box}body{margin:0;background:#e7edf2;color:#162d43;font-family:Arial,sans-serif;padding:28px}
article{width:1120px;background:white;padding:40px;border-top:8px solid #087e8b;margin:auto}
.tag{color:#087e8b;font-weight:bold;font-size:16px;letter-spacing:1px}h1{font-size:32px;margin:14px 0}p{font-size:18px;line-height:1.5}
pre{background:#142b40;color:#f5f8fa;padding:24px;font:17px/1.6 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;border-radius:8px}
footer{margin-top:22px;padding-top:18px;border-top:1px solid #cbd5e1;color:#4a6072;font-size:16px;line-height:1.5}
table{border-collapse:collapse;width:100%;font-size:17px}td,th{border-bottom:1px solid #dae3eb;padding:10px;text-align:left}th{background:#eef6f7}
.note{background:#eef6f7;border-left:4px solid #087e8b;padding:16px;font-size:18px;line-height:1.5}
'''


def page(name, title, subtitle, body):
    markup = f'''<!doctype html><html lang="pt-br"><meta charset="utf-8"><title>{html.escape(title)}</title>
<style>{STYLE}</style><article id="evidencia"><div class="tag">DOUGLAS HONÓRIO · LABORATÓRIO SOC N1</div>
<h1>{html.escape(title)}</h1><p>{html.escape(subtitle)}</p>{body}
<footer>Dados fictícios · Python local · Reprodução para documentação por automação assistida por IA.<br>
Captura de relatório HTML com saída real do script; não é uma captura do VS Code do aluno.<br>
Execução original do aluno e comparação documentadas em MEU_RELATORIO.md. Não houve uso de Sentinel ou contas reais.</footer></article></html>'''
    (OUT / name).write_text(markup, encoding='utf-8')


def run_case(rows, stem, expected_total, expected_alerts):
    with tempfile.TemporaryDirectory(prefix='soc-evidencia-') as folder:
        work = Path(folder)
        (work / 'dados').mkdir()
        shutil.copy2(BASE / 'analisar_logins.py', work / 'analisar_logins.py')
        with (work / 'dados' / 'logins.csv').open('w', encoding='utf-8', newline='') as file:
            writer = csv.DictWriter(file, fieldnames=['timestamp', 'usuario', 'ip', 'resultado'])
            writer.writeheader()
            writer.writerows(rows)
        proc = subprocess.run([sys.executable, '-X', 'utf8', 'analisar_logins.py'],
                              cwd=work, capture_output=True, encoding='utf-8', check=True)
        assert f'Registros analisados: {expected_total}' in proc.stdout
        assert f'Alertas para triagem: {expected_alerts}' in proc.stdout
        (OUT / f'{stem}.txt').write_text(proc.stdout, encoding='utf-8')
        title = f'{expected_total} eventos · {expected_alerts} alerta' + ('s' if expected_alerts != 1 else '')
        subtitle = 'Cenário original restaurado: cinco falhas da Ana e depois um sucesso.' if expected_alerts else 'Cenário de comparação: duas falhas removidas; restam três falhas da Ana.'
        page(f'{stem}.html', title, subtitle, '<pre>' + html.escape(proc.stdout) + '</pre><div class="note">' + ('O padrão exige investigação, mas não confirma invasão.' if expected_alerts else 'Não atingir o limiar da regra não garante que o acesso seja seguro.') + '</div>')


with (BASE / 'dados' / 'logins.csv').open(encoding='utf-8-sig', newline='') as file:
    original = list(csv.DictReader(file))
assert len(original) == 8, 'Restaure os oito eventos originais antes de gerar evidencias.'
run_case(original, '01-cenario-original', 8, 1)
reduced = [row for row in original if not (row['usuario'] == 'ana' and row['timestamp'] in {
    '2026-12-30T10:03:00+00:00', '2026-12-30T10:05:00+00:00'})]
run_case(reduced, '02-cenario-comparacao', 6, 0)
table = '<table><tr><th>Horário UTC</th><th>Usuário</th><th>Origem</th><th>Resultado</th></tr>'
for row in original:
    table += '<tr>' + ''.join('<td>' + html.escape(value) + '</td>' for value in [row['timestamp'][11:19], row['usuario'], row['ip'], row['resultado']]) + '</tr>'
table += '</table>'
page('03-dados-e-triagem.html', 'Do registro à triagem', 'Oito eventos fictícios: confira a evidência antes de concluir.', table + '''
<p><b>Hipótese legítima:</b> a usuária pode ter errado a senha antes de acertar.</p>
<p><b>Contexto pendente:</b> confirmar as tentativas com Ana, dispositivo, MFA e atividades após o login.</p>
<div class="note"><b>Conclusão:</b> alerta para investigação. Ainda não há contexto suficiente para confirmar invasão ou classificar como falso positivo.</div>''')
(OUT / 'LEIA-ME.md').write_text('''# Evidências reproduzidas para documentação

As imagens são capturas de relatórios HTML que exibem saídas reais de execuções locais de `analisar_logins.py`. A reprodução foi feita por automação assistida por IA, em diretórios temporários; não é captura das janelas originais do aluno. O relatório pessoal registra o exercício guiado que ele realizou.

- `01-cenario-original.txt`: 8 registros e 1 alerta.
- `02-cenario-comparacao.txt`: 6 registros e 0 alertas, removendo as falhas de 10:03 e 10:05 UTC na reprodução.
- As páginas HTML podem ser abertas no navegador. As imagens PNG documentam sua renderização.
- `gerar_evidencias.py` executa os cenários novamente e verifica as contagens esperadas. Os dados originais não são alterados.
- Os horários dos logs são fictícios e não indicam a data da execução.
''', encoding='utf-8')
print('Cenarios reproduzidos e contagens verificadas: 8/1 e 6/0. Dados originais preservados.')
