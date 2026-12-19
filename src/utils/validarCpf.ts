export function validarCPF(cpfBruto: string): boolean {
    // Remove qualquer caractere que não seja número
    const cpf = cpfBruto.replace(/\D/g, '');

    //Tem que digitar 11 números 
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    //Verificar 1º digito verificador
    let soma = 0;
    for (let i = 0; i < 9; i++) {
        soma += Number(cpf.charAt(i)) * (10 - i); //Calcula a soma dos produtos dos primeiros 9 dígitos do CPF pelos pesos decrescentes de 10 a 2
    }
    let resto = (soma * 10) % 11; //Calcula o resto da divisão da soma por 11
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== Number(cpf.charAt(9))) return false;

    //Verificar 2º digito verificador
    soma = 0;
    for (let i = 0; i < 10 ; i++) {
        soma += Number(cpf.charAt(i)) * (11 - i); //Calcula a soma dos produtos dos primeiros 10 dígitos do CPF pelos pesos decrescentes de 11 a 2    
    }
    resto = (soma * 10) % 11; //Calcula o resto da divisão da soma por 11
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== Number(cpf.charAt(10))) return false;

    return true; //Se passou por todas as validações, o CPF é válido
}