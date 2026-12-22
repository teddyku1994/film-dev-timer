/** Developer brown, stop-bath yellow, fixer green-grey, wash blue, sensitiser pink, toner teal. */
export const LIQUIDS = ['#d18b35', '#f0cf3a', '#9fbfa6', '#69aede', '#e08fa9', '#4fb8ab'];

export const liquidOf = (step: number) => LIQUIDS[step % LIQUIDS.length];
