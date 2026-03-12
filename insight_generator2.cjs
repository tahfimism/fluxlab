const fs = require('fs');
const path = require('path');

const circuitsDir = path.join(__dirname, 'src', 'circuits');
const files = fs.readdirSync(circuitsDir).filter(f => f.endsWith('.ts') && f !== 'index.ts');

function getInsightsForComponent(id, type, circuitName) {
    const name = id.toUpperCase();
    let inc = [], dec = [];

    if (name.includes('VCC') || name.includes('VDD')) {
        inc = [
            'Raises the DC load line, increasing quiescent Vce/Vds.',
            'Provides more output voltage swing headroom before saturation.',
            'Increases overall power dissipation in the circuit.'
        ];
        dec = [
            'Lowers the DC load line, reducing Vce/Vds headroom.',
            'Increases the likelihood of the output signal clipping prematurely.',
            'Decreases overall power consumption.'
        ];
    } else if (name.includes('VEE') || name.includes('VSS')) {
        inc = [
            'Makes the negative supply less negative (closer to 0V).',
            'Can reduce the dynamic range for negative signal swings.',
            'May alter the bias point of the active components.'
        ];
        dec = [
            'Makes the negative supply more negative.',
            'Increases the dynamic range for negative signal swings.',
            'Increases total voltage across the circuit, increasing power dissipation.'
        ];
    } else if (name === 'RB' || name === 'RB1' || name === 'RB2' || name === 'R1' || name === 'R2') {
        inc = [
            `Increases the resistance in the base biasing network (${name}).`,
            'Decreases the base current (Ib), shifting the Q-point closer to cutoff.',
            'Collector current (Ic) drops, causing quiescent Vce to increase.'
        ];
        dec = [
            `Decreases the resistance in the base biasing network (${name}).`,
            'Increases the base current (Ib), shifting the Q-point closer to saturation.',
            'Collector current (Ic) rises, causing quiescent Vce to decrease.'
        ];
    } else if (name === 'RC' || name === 'RD') {
        inc = [
            `Increases the voltage drop across the collector/drain resistor (${name}).`,
            'Shifts the Q-point closer to saturation (lower Vce/Vds).',
            'In AC analysis, this generally increases the magnitude of the voltage gain (|Av|) but also increases output impedance (Zout).'
        ];
        dec = [
            `Decreases the voltage drop across the collector/drain resistor (${name}).`,
            'Shifts the Q-point closer to cutoff, providing more voltage headroom.',
            'In AC analysis, this reduces the voltage gain (|Av|) and decreases output impedance (Zout).'
        ];
    } else if (name === 'RE' || name === 'RS') {
        inc = [
            `Increases negative DC feedback from the emitter/source resistor (${name}).`,
            'Improves Q-point stability against temperature and beta/gm variations.',
            'Decreases collector/drain current. If unbypassed, it severely reduces AC voltage gain while significantly increasing input impedance.'
        ];
        dec = [
            `Reduces negative DC feedback from the emitter/source resistor (${name}).`,
            'Makes the Q-point more sensitive to parameter variations.',
            'Increases collector/drain current. If unbypassed, it increases AC voltage gain but lowers input impedance.'
        ];
    } else if (name === 'RL') {
        inc = [
            'Reduces the loading effect on the amplifier output.',
            'Increases the effective AC voltage gain closer to the unloaded or open-circuit gain.',
            'Allows for a larger output voltage swing without clipping.'
        ];
        dec = [
            'Increases the loading effect on the amplifier output.',
            'Decreases the effective AC voltage gain as more signal is dropped across the internal output impedance.',
            'May cause premature signal clipping or distortion if the load draws too much current.'
        ];
    } else if (name === 'BETA' || name === 'Β' || name === 'HFE') {
        inc = [
            'Increases the DC current gain of the transistor.',
            'For a given base current, collector current (Ic) increases, pushing the Q-point higher.',
            'Increases AC input impedance (Zin) and may slightly increase voltage gain.'
        ];
        dec = [
            'Decreases the DC current gain of the transistor.',
            'Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.',
            'Decreases AC input impedance (Zin).'
        ];
    } else if (name === 'VBE') {
        inc = [
            'Models a higher forward voltage drop for the base-emitter junction.',
            'Decreases the available voltage across the base resistor, reducing base current (Ib).',
            'Shifts the Q-point slightly towards cutoff.'
        ];
        dec = [
            'Models a lower forward voltage drop for the base-emitter junction (e.g. at higher temperatures).',
            'Increases the available voltage across the base resistor, increasing base current (Ib).',
            'Shifts the Q-point slightly towards saturation.'
        ];
    } else if (type === 'capacitor') {
        inc = [
            `Increases the capacitance of ${name}.`,
            'Lowers the capacitive reactance (Xc) at a given frequency.',
            'Shifts the lower cutoff frequency downward, improving the low-frequency response of the circuit.'
        ];
        dec = [
            `Decreases the capacitance of ${name}.`,
            'Increases the capacitive reactance (Xc) at a given frequency.',
            'Shifts the lower cutoff frequency upward, reducing the low-frequency response.'
        ];
    } else if (name === 'FREQ') {
        inc = [
            'Increases the operating frequency of the AC signal.',
            'Capacitors act more like short circuits, which is ideal for mid-band operation.',
            'If increased too much, parasitic capacitances (not modeled here) would start to reduce gain.'
        ];
        dec = [
            'Decreases the operating frequency of the AC signal.',
            'Coupling and bypass capacitors present higher reactance.',
            'If decreased below the lower cutoff frequency, the output signal will be heavily attenuated.'
        ];
    } else if (name === 'VI' || name === 'VIN') {
        inc = [
            'Increases the amplitude of the input AC signal.',
            'Results in a larger output voltage swing.',
            'If increased beyond the linear region (headroom), the output waveform will experience clipping distortion.'
        ];
        dec = [
            'Decreases the amplitude of the input AC signal.',
            'Results in a smaller output voltage swing.',
            'Maintains the transistor firmly within its linear active region.'
        ];
    } else if (type === 'resistor') {
        inc = [
            `Increases the resistance of ${name}.`,
            'According to Ohm\'s law, this will decrease the current through this branch if voltage is constant.',
            'Increases the voltage drop across it for a given current, potentially altering the bias point.'
        ];
        dec = [
            `Decreases the resistance of ${name}.`,
            'According to Ohm\'s law, this will increase the current through this branch if voltage is constant.',
            'Decreases the voltage drop across it for a given current.'
        ];
    } else {
        inc = [`Increasing ${name} alters the circuit parameters based on its specific role.`];
        dec = [`Decreasing ${name} alters the circuit parameters based on its specific role.`];
    }

    return { inc, dec };
}

files.forEach(file => {
    const filePath = path.join(circuitsDir, file);
    let content = fs.readFileSync(filePath, 'utf8');

    // Find the template definition
    const templateRegex = /export\s+const\s+\w+Template\s*:\s*CircuitTemplate\s*=\s*\{([\s\S]*?)\n\};/g;
    let newContent = content;

    let match;
    while ((match = templateRegex.exec(content)) !== null) {
        const templateBody = match[1];

        // Extract components array properly
        const componentsStart = templateBody.indexOf('components: [');
        if (componentsStart === -1) continue;

        let bracketCount = 0;
        let componentsEnd = -1;
        for (let i = componentsStart + 12; i < templateBody.length; i++) {
            if (templateBody[i] === '[') bracketCount++;
            else if (templateBody[i] === ']') {
                bracketCount--;
                if (bracketCount === 0) {
                    componentsEnd = i + 1;
                    break;
                }
            }
        }

        if (componentsEnd === -1) continue;

        const componentsStr = templateBody.substring(componentsStart, componentsEnd);

        // Extract IDs and types
        const compRegex = /\{\s*id:\s*['"]([^'"]+)['"]\s*,\s*type:\s*['"]([^'"]+)['"]/g;
        let compMatch;
        const components = [];
        while ((compMatch = compRegex.exec(componentsStr)) !== null) {
            components.push({ id: compMatch[1], type: compMatch[2] });
        }

        // Generate insights
        const generatedInsights = components.map(comp => {
            const { inc, dec } = getInsightsForComponent(comp.id, comp.type, file);
            return `    { paramId: '${comp.id}', direction: 'increase', messages: ${JSON.stringify(inc)} },\n    { paramId: '${comp.id}', direction: 'decrease', messages: ${JSON.stringify(dec)} }`;
        });

        const insightsString = `insights: [\n${generatedInsights.join(',\n')}\n  ]`;

        // Check if insights already exists in this template body
        const insightsRegex = /insights:\s*\[[\s\S]*?\]/g;
        let newTemplateBody = templateBody;

        if (insightsRegex.test(templateBody)) {
            newTemplateBody = templateBody.replace(insightsRegex, insightsString);
        } else {
            // insert after components
            newTemplateBody = templateBody.substring(0, componentsEnd) + ',\n  ' + insightsString + templateBody.substring(componentsEnd);
        }

        newContent = newContent.replace(match[0], match[0].replace(templateBody, newTemplateBody));
    }

    if (newContent !== content) {
        fs.writeFileSync(filePath, newContent);
        console.log(`Updated ${file}`);
    } else {
        console.log(`No change for ${file}`);
    }
});

console.log('Finished injecting high-quality insights.');
