/**
 * Copyright (c) 2017-2019 Rafael da Silva Rocha. MIT License.
 *
 * Tests for linear upsampling with the LPF disabled.
 *
 * Output index i is aligned to the original position
 * i * (oldSampleRate / newSampleRate). Positions past the last original
 * sample are padded with zero and still take part in the interpolation.
 *
 */

var assert = assert || require('assert');
var WaveFile = WaveFile || require('../loader.js');

describe('Tick: 8-bit 8kHz to 16kHz linear, no LPF', function() {

    // Bit depth is reduced first, then the sample rate is doubled.
    var wav = new WaveFile();
    wav.fromScratch(1, 8000, '32', [1, -1, 0, 2147483647]);
    wav.toBitDepth('8');
    wav.toSampleRate(16000, {method: 'linear', LPF: false});

    it('sample rate must be 16000', function() {
        assert.equal(wav.fmt.sampleRate, 16000);
    });
    it('must produce eight unsigned samples', function() {
        assert.equal(wav.data.samples.length, 8);
    });
    it('index 5 must be the rounded midpoint of 128 and 255 (192)', function() {
        assert.equal(wav.getSample(5), 192);
    });
    it('index 6 must keep full scale 255', function() {
        assert.equal(wav.getSample(6), 255);
    });
    it('index 7 is half of 255 and an out-of-range zero, rounded to 128',
        function() {
            assert.equal(wav.getSample(7), 128);
        });
    it('the eight unsigned samples must be 128,128,128,128,128,192,255,128',
        function() {
            assert.deepEqual(Array.from(wav.data.samples),
                [128, 128, 128, 128, 128, 192, 255, 128]);
        });
});

describe('Ramp: 16-bit 4Hz to 8Hz linear, no LPF', function() {

    var wav = new WaveFile();
    wav.fromScratch(1, 4, '16', [0, 1000, 2000, 3000]);
    wav.toSampleRate(8, {method: 'linear', LPF: false});

    it('bit depth must stay 16', function() {
        assert.equal(wav.fmt.bitsPerSample, 16);
    });
    it('must produce eight samples', function() {
        assert.equal(wav.getSamples().length, 8);
    });
    it('last sample is half of 3000 and an out-of-range zero (1500)',
        function() {
            assert.equal(wav.getSample(7), 1500);
        });
    it('the eight samples must be 0,500,1000,1500,2000,2500,3000,1500',
        function() {
            assert.deepEqual(Array.from(wav.getSamples()),
                [0, 500, 1000, 1500, 2000, 2500, 3000, 1500]);
        });
});
