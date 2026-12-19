export async function buscarEnderecoPorCEP(cepBruto: string) {
  const cep = cepBruto.replace(/\D/g, '');

  if (cep.length !== 8) {
    return null;
  }

  try {
    // 1. Tenta primeiro pela BrasilAPI
    const resposta = await fetch(`https://brasilapi.com.br/api/cep/v1/${cep}`);

    if (resposta.ok) {
      const dados = (await resposta.json()) as {
        cep: string;
        street: string;
        neighborhood: string;
        city: string;
        state: string;
      };

      return {
        cep: dados.cep.replace(/\D/g, ''),
        rua: dados.street || 'Rua não informada',
        bairro: dados.neighborhood || 'Centro',
        cidade: dados.city,
        estado: dados.state,
      };
    }

    // 2. Se não achar, tenta pelo ViaCEP como reserva
    const respViaCep = await fetch(`https://viacep.com.br/${cep}/json/`);
    if (respViaCep.ok) {
      const dadosViaCep = (await respViaCep.json()) as {
        logradouro: string;
        bairro: string;
        localidade: string;
        uf: string;
        erro?: boolean;
      };

      if (!dadosViaCep.erro) {
        return {
          cep,
          rua: dadosViaCep.logradouro || 'Rua não informada',
          bairro: dadosViaCep.bairro || 'Centro',
          cidade: dadosViaCep.localidade,
          estado: dadosViaCep.uf,
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Erro na consulta de CEP:', error);
    return null;
  }
}
